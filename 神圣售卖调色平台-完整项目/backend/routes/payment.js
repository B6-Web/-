const express = require('express');
const QRCode = require('qrcode');
const Order = require('../models/Order');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

// 生成充值二维码(个人收款码模式)
router.post('/recharge', auth, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount < 1) {
      return res.status(400).json({ success: false, message: '充值金额不能小于1元' });
    }

    // 计算金币 (1元 = 100金币)
    const coinRate = parseInt(process.env.COIN_RATE) || 100;
    const coins = Math.floor(amount * coinRate);

    // 创建待支付订单
    const order = new Order({
      user: req.user.userId,
      type: 'recharge',
      amount: amount,
      coins: coins,
      status: 'pending',
      payment: {
        method: 'alipay', // 默认支付宝，也可以提供微信选项
        qrCode: process.env.ALIPAY_QR_URL // 您的支付宝收款码URL
      },
      clientInfo: {
        ip: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    await order.save();

    // 生成支付二维码(使用您的收款码)
    const qrCodeDataUrl = await QRCode.toDataURL(
      `支付宝转账|金额:${amount}元|订单:${order.orderNo}`,
      { width: 300, margin: 2 }
    );

    res.json({
      success: true,
      data: {
        orderNo: order.orderNo,
        amount: amount,
        coins: coins,
        qrCode: qrCodeDataUrl,
        alipayQr: process.env.ALIPAY_QR_URL,
        wechatQr: process.env.WECHAT_QR_URL,
        expireAt: order.expireAt
      }
    });
  } catch (error) {
    console.error('生成充值二维码错误:', error);
    res.status(500).json({ success: false, message: '生成二维码失败' });
  }
});

// 提交支付凭证
router.post('/:orderNo/proof', auth, async (req, res) => {
  try {
    const { proofImage, remark } = req.body;
    const { orderNo } = req.params;

    const order = await Order.findOne({ orderNo, user: req.user.userId });

    if (!order) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: '订单状态不允许提交凭证' });
    }

    order.status = 'paid';
    order.payment.proofImage = proofImage;
    order.payment.paidAt = new Date();
    order.processLogs.push({
      action: 'submit_proof',
      operator: req.user.userId,
      remark: remark || '用户提交支付凭证'
    });

    await order.save();

    res.json({
      success: true,
      message: '支付凭证已提交，等待管理员审核',
      data: { orderNo: order.orderNo, status: order.status }
    });
  } catch (error) {
    console.error('提交支付凭证错误:', error);
    res.status(500).json({ success: false, message: '提交失败' });
  }
});

// 管理员审核充值
router.post('/:orderNo/verify', auth, adminOnly, async (req, res) => {
  const session = await Order.startSession();

  try {
    await session.withTransaction(async () => {
      const { orderNo } = req.params;
      const { approved, remark } = req.body;

      const order = await Order.findOne({ orderNo }).session(session);

      if (!order) {
        throw new Error('订单不存在');
      }

      if (order.status !== 'paid' && order.status !== 'pending') {
        throw new Error('订单状态不允许审核');
      }

      if (approved) {
        // 通过审核，增加用户金币
        const user = await User.findById(order.user).session(session);
        await user.addCoins(order.coins, `充值: ${order.amount}元`, session);

        // 更新订单状态
        order.status = 'completed';
        order.payment.verifiedBy = req.user.userId;
        order.payment.verifiedAt = new Date();
        order.processLogs.push({
          action: 'verify_pass',
          operator: req.user.userId,
          remark: remark || '审核通过'
        });

        // 增加用户总充值金额
        user.totalRecharge += order.amount;
        await user.save({ session });
      } else {
        // 拒绝审核
        order.status = 'cancelled';
        order.processLogs.push({
          action: 'verify_reject',
          operator: req.user.userId,
          remark: remark || '审核拒绝'
        });
      }

      await order.save({ session });

      res.json({
        success: true,
        message: approved ? '审核通过，金币已到账' : '已拒绝',
        data: { orderNo: order.orderNo, status: order.status }
      });
    });
  } catch (error) {
    console.error('审核充值错误:', error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    await session.endSession();
  }
});

// 申请提现
router.post('/withdraw', auth, async (req, res) => {
  try {
    const { amount, method, account, realName } = req.body;

    const minWithdraw = 10; // 最低提现10元
    if (amount < minWithdraw) {
      return res.status(400).json({ success: false, message: `最低提现金额为${minWithdraw}元` });
    }

    // 计算需要扣除的金币
    const coinRate = parseInt(process.env.COIN_RATE) || 100;
    const coins = Math.floor(amount * coinRate);

    const user = await User.findById(req.user.userId);

    if (user.coins < coins) {
      return res.status(400).json({ 
        success: false, 
        message: `金币不足，需要${coins}金币，您只有${user.coins}金币` 
      });
    }

    // 创建提现订单
    const order = new Order({
      user: req.user.userId,
      type: 'withdraw',
      amount: amount,
      coins: coins,
      status: 'pending',
      withdrawInfo: {
        method,
        account,
        realName,
        fee: parseFloat(process.env.PLATFORM_FEE) || 0.5
      },
      clientInfo: {
        ip: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    await order.save();

    // 冻结金币
    user.coins -= coins;
    user.frozenCoins += coins;
    await user.save();

    res.json({
      success: true,
      message: '提现申请已提交，等待审核',
      data: {
        orderNo: order.orderNo,
        amount: amount,
        fee: order.withdrawInfo.fee,
        actualAmount: amount - order.withdrawInfo.fee,
        remainingCoins: user.coins
      }
    });
  } catch (error) {
    console.error('申请提现错误:', error);
    res.status(500).json({ success: false, message: '申请提现失败' });
  }
});

// 管理员处理提现
router.post('/withdraw/:orderNo/process', auth, adminOnly, async (req, res) => {
  const session = await Order.startSession();

  try {
    await session.withTransaction(async () => {
      const { orderNo } = req.params;
      const { approved, remark, transferProof } = req.body;

      const order = await Order.findOne({ orderNo, type: 'withdraw' }).session(session);

      if (!order) {
        throw new Error('订单不存在');
      }

      if (order.status !== 'pending') {
        throw new Error('订单状态不允许处理');
      }

      const user = await User.findById(order.user).session(session);

      if (approved) {
        // 通过提现
        order.status = 'completed';
        order.processLogs.push({
          action: 'withdraw_approve',
          operator: req.user.userId,
          remark: remark || '提现通过',
          transferProof
        });

        // 扣除冻结金币
        user.frozenCoins -= order.coins;
        user.totalWithdraw += order.amount;
        await user.save({ session });
      } else {
        // 拒绝提现，返还金币
        order.status = 'cancelled';
        order.processLogs.push({
          action: 'withdraw_reject',
          operator: req.user.userId,
          remark: remark || '提现被拒绝'
        });

        user.frozenCoins -= order.coins;
        user.coins += order.coins;
        await user.save({ session });
      }

      await order.save({ session });

      res.json({
        success: true,
        message: approved ? '提现已通过' : '已拒绝并返还金币',
        data: { orderNo: order.orderNo, status: order.status }
      });
    });
  } catch (error) {
    console.error('处理提现错误:', error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    await session.endSession();
  }
});

// 获取我的订单列表
router.get('/orders', auth, async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20 } = req.query;

    const query = { user: req.user.userId };
    if (type) query.type = type;
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('resource', 'title coverImage')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: {
        list: orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ success: false, message: '获取订单列表失败' });
  }
});

// 管理员获取所有订单(待审核)
router.get('/admin/orders', auth, adminOnly, async (req, res) => {
  try {
    const { type, status = 'pending', page = 1, limit = 20 } = req.query;

    const query = { status };
    if (type) query.type = type;

    const orders = await Order.find(query)
      .populate('user', 'nickname avatar qqOpenId')
      .populate('resource', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: {
        list: orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取管理订单错误:', error);
    res.status(500).json({ success: false, message: '获取订单列表失败' });
  }
});

module.exports = router;
