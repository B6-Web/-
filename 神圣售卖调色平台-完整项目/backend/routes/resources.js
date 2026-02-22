const express = require('express');
const Resource = require('../models/Resource');
const User = require('../models/User');
const Order = require('../models/Order');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

// 获取资源列表
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      keyword, 
      sort = 'createdAt', 
      order = 'desc',
      hot,
      free
    } = req.query;

    const query = { status: 'approved' };

    if (category) query.category = category;
    if (free === 'true') query.isFree = true;
    if (hot === 'true') query.isHot = true;
    if (keyword) {
      query.$text = { $search: keyword };
    }

    const sortOption = {};
    sortOption[sort] = order === 'asc' ? 1 : -1;

    const resources = await Resource.find(query)
      .populate('author', 'nickname avatar')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Resource.countDocuments(query);

    res.json({
      success: true,
      data: {
        list: resources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('获取资源列表错误:', error);
    res.status(500).json({ success: false, message: '获取资源列表失败' });
  }
});

// 获取资源详情
router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('author', 'nickname avatar level');

    if (!resource) {
      return res.status(404).json({ success: false, message: '资源不存在' });
    }

    // 增加浏览量
    await resource.incrementViews();

    // 检查当前用户是否已解锁
    let isUnlocked = false;
    if (req.headers.authorization) {
      try {
        const jwt = require('jsonwebtoken');
        const token = req.headers.authorization.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const order = await Order.findOne({
          user: decoded.userId,
          resource: resource._id,
          type: 'unlock',
          status: 'completed'
        });

        isUnlocked = !!order || resource.isFree;
      } catch (e) {
        // token无效，不处理
      }
    }

    res.json({
      success: true,
      data: {
        ...resource.toObject(),
        isUnlocked
      }
    });
  } catch (error) {
    console.error('获取资源详情错误:', error);
    res.status(500).json({ success: false, message: '获取资源详情失败' });
  }
});

// 解锁资源
router.post('/:id/unlock', auth, async (req, res) => {
  const session = await Resource.startSession();

  try {
    await session.withTransaction(async () => {
      const resource = await Resource.findById(req.params.id).session(session);

      if (!resource) {
        throw new Error('资源不存在');
      }

      if (resource.status !== 'approved') {
        throw new Error('资源未通过审核');
      }

      // 检查是否已解锁
      const existingOrder = await Order.findOne({
        user: req.user.userId,
        resource: resource._id,
        type: 'unlock',
        status: 'completed'
      }).session(session);

      if (existingOrder) {
        throw new Error('您已解锁过此资源');
      }

      // 免费资源直接解锁
      if (resource.isFree) {
        await Order.create([{
          user: req.user.userId,
          type: 'unlock',
          resource: resource._id,
          coins: 0,
          amount: 0,
          status: 'completed',
          clientInfo: { ip: req.ip, userAgent: req.headers['user-agent'] }
        }], { session });

        await resource.incrementDownloads();

        res.json({
          success: true,
          message: '解锁成功',
          data: { remainingCoins: req.user.coins }
        });
        return;
      }

      // 检查金币余额
      const user = await User.findById(req.user.userId).session(session);

      if (user.coins < resource.coins) {
        throw new Error(`金币不足，需要${resource.coins}金币，您只有${user.coins}金币`);
      }

      // 扣除金币
      await user.addCoins(-resource.coins, `解锁资源: ${resource.title}`, session);

      // 创建订单
      await Order.create([{
        user: req.user.userId,
        type: 'unlock',
        resource: resource._id,
        coins: resource.coins,
        amount: resource.coins,
        status: 'completed',
        clientInfo: { ip: req.ip, userAgent: req.headers['user-agent'] }
      }], { session });

      // 增加下载量
      await resource.incrementDownloads();

      // 给作者增加金币(平台抽成10%)
      const authorReward = Math.floor(resource.coins * 0.9);
      if (authorReward > 0 && resource.author.toString() !== req.user.userId) {
        const author = await User.findById(resource.author).session(session);
        await author.addCoins(authorReward, `资源被下载: ${resource.title}`, session);
      }

      res.json({
        success: true,
        message: '解锁成功',
        data: { remainingCoins: user.coins }
      });
    });
  } catch (error) {
    console.error('解锁资源错误:', error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    await session.endSession();
  }
});

// 获取下载链接
router.post('/:id/download', auth, async (req, res) => {
  try {
    const { type } = req.body; // 'online' 或 'pan'
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: '资源不存在' });
    }

    // 检查是否已解锁
    const order = await Order.findOne({
      user: req.user.userId,
      resource: resource._id,
      type: 'unlock',
      status: 'completed'
    });

    if (!order && !resource.isFree) {
      return res.status(403).json({ success: false, message: '请先解锁此资源' });
    }

    let downloadInfo = {};

    if (type === 'pan' && resource.panUrl) {
      downloadInfo = {
        type: 'pan',
        url: resource.panUrl,
        code: resource.panCode
      };
    } else if (type === 'online' && resource.onlineFiles.length > 0) {
      downloadInfo = {
        type: 'online',
        files: resource.onlineFiles
      };
    } else {
      return res.status(400).json({ success: false, message: '下载方式不可用' });
    }

    res.json({
      success: true,
      data: downloadInfo
    });
  } catch (error) {
    console.error('获取下载链接错误:', error);
    res.status(500).json({ success: false, message: '获取下载链接失败' });
  }
});

// 发布资源(需要审核)
router.post('/', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      tags,
      coverImage,
      previewImages,
      downloadType,
      onlineFiles,
      panUrl,
      panCode,
      coins,
      isFree
    } = req.body;

    const resource = new Resource({
      title,
      description,
      category,
      tags: tags || [],
      coverImage,
      previewImages: previewImages || [],
      downloadType,
      onlineFiles: onlineFiles || [],
      panUrl,
      panCode,
      coins: isFree ? 0 : coins,
      isFree: isFree || false,
      author: req.user.userId,
      authorName: req.user.nickname,
      status: 'pending', // 需要审核
      fileCount: onlineFiles ? onlineFiles.length : 0
    });

    await resource.save();

    // 增加用户上传计数
    await User.findByIdAndUpdate(req.user.userId, { $inc: { uploadCount: 1 } });

    res.json({
      success: true,
      message: '资源提交成功，等待审核',
      data: { id: resource._id }
    });
  } catch (error) {
    console.error('发布资源错误:', error);
    res.status(500).json({ success: false, message: '发布资源失败' });
  }
});

// 管理员审核资源
router.put('/:id/review', auth, adminOnly, async (req, res) => {
  try {
    const { status, reason } = req.body;

    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: '资源不存在' });
    }

    resource.status = status;
    resource.reviewInfo = {
      reviewer: req.user.userId,
      reviewedAt: new Date(),
      reason: reason || ''
    };

    await resource.save();

    res.json({
      success: true,
      message: status === 'approved' ? '审核通过' : '已拒绝',
      data: resource
    });
  } catch (error) {
    console.error('审核资源错误:', error);
    res.status(500).json({ success: false, message: '审核失败' });
  }
});

module.exports = router;
