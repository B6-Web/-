const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

// QQ登录回调
router.post('/qq/callback', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: '缺少授权码' });
    }

    const appId = process.env.QQ_APP_ID;
    const appKey = process.env.QQ_APP_KEY;
    const redirectUri = `${process.env.FRONTEND_URL}/login`;

    // 1. 用code换取access_token
    const tokenRes = await axios.get('https://graph.qq.com/oauth2.0/token', {
      params: {
        grant_type: 'authorization_code',
        client_id: appId,
        client_secret: appKey,
        code: code,
        redirect_uri: redirectUri
      }
    });

    // 解析返回的字符串格式
    const tokenData = new URLSearchParams(tokenRes.data);
    const accessToken = tokenData.get('access_token');

    if (!accessToken) {
      return res.status(400).json({ success: false, message: '获取access_token失败' });
    }

    // 2. 获取OpenID
    const openIdRes = await axios.get('https://graph.qq.com/oauth2.0/me', {
      params: { access_token: accessToken }
    });

    // 解析回调函数格式的JSONP响应
    const openIdMatch = openIdRes.data.match(/callback\((.+)\)/);
    if (!openIdMatch) {
      return res.status(400).json({ success: false, message: '获取OpenID失败' });
    }

    const openIdData = JSON.parse(openIdMatch[1]);
    const openId = openIdData.openid;

    // 3. 获取用户信息
    const userInfoRes = await axios.get('https://graph.qq.com/user/get_user_info', {
      params: {
        access_token: accessToken,
        oauth_consumer_key: appId,
        openid: openId
      }
    });

    const qqUserInfo = userInfoRes.data;

    if (qqUserInfo.ret !== 0) {
      return res.status(400).json({ success: false, message: qqUserInfo.msg || '获取用户信息失败' });
    }

    // 4. 查找或创建用户
    let user = await User.findOne({ qqOpenId: openId });

    if (!user) {
      // 新用户注册
      const isSuperAdmin = qqUserInfo.qq === process.env.SUPER_ADMIN_QQ;

      user = new User({
        qqOpenId: openId,
        nickname: qqUserInfo.nickname || 'QQ用户',
        avatar: qqUserInfo.figureurl_qq_2 || qqUserInfo.figureurl_qq_1 || '/default-avatar.png',
        coins: parseInt(process.env.DEFAULT_COINS) || 100,
        role: isSuperAdmin ? 'superadmin' : 'user',
        lastLoginIp: req.ip,
        lastLoginTime: new Date()
      });

      await user.save();
    } else {
      // 更新登录信息
      user.lastLoginIp = req.ip;
      user.lastLoginTime = new Date();

      // 更新头像和昵称
      if (qqUserInfo.nickname) user.nickname = qqUserInfo.nickname;
      if (qqUserInfo.figureurl_qq_2) user.avatar = qqUserInfo.figureurl_qq_2;
      else if (qqUserInfo.figureurl_qq_1) user.avatar = qqUserInfo.figureurl_qq_1;

      await user.save();
    }

    // 检查用户状态
    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: '账号已被封禁' });
    }

    // 5. 生成JWT
    const token = jwt.sign(
      { 
        userId: user._id, 
        role: user.role,
        openId: user.qqOpenId 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    // 6. 返回用户信息和token
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          nickname: user.nickname,
          avatar: user.avatar,
          coins: user.coins,
          role: user.role,
          level: user.level,
          isNewUser: user.createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });

  } catch (error) {
    console.error('QQ登录错误:', error);
    res.status(500).json({ 
      success: false, 
      message: error.response?.data?.message || '登录失败，请重试' 
    });
  }
});

// 获取当前用户信息
router.get('/userinfo', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -qqOpenId');

    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        nickname: user.nickname,
        avatar: user.avatar,
        email: user.email,
        phone: user.phone,
        coins: user.coins,
        role: user.role,
        level: user.level,
        exp: user.exp,
        status: user.status,
        uploadCount: user.uploadCount,
        downloadCount: user.downloadCount,
        taskCompleteCount: user.taskCompleteCount,
        consecutiveSignIn: user.consecutiveSignIn,
        lastSignInDate: user.lastSignInDate,
        inviteCode: user.inviteCode,
        inviteCount: user.inviteCount,
        createdAt: user.createdAt,
        withdrawInfo: user.withdrawInfo
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ success: false, message: '获取用户信息失败' });
  }
});

// 退出登录
router.post('/logout', auth, async (req, res) => {
  // 这里可以处理token黑名单等逻辑
  res.json({ success: true, message: '退出成功' });
});

// 刷新token
router.post('/refresh', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || user.status !== 'active') {
      return res.status(401).json({ success: false, message: '用户状态异常' });
    }

    const newToken = jwt.sign(
      { userId: user._id, role: user.role, openId: user.qqOpenId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      success: true,
      data: { token: newToken }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '刷新token失败' });
  }
});

module.exports = router;
