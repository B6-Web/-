const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 验证JWT token
const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: '未提供认证令牌' });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 将用户信息附加到请求对象
    req.user = decoded;

    // 可选：验证用户是否仍然存在且状态正常
    const user = await User.findById(decoded.userId).select('status role');

    if (!user) {
      return res.status(401).json({ success: false, message: '用户不存在' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: '账号已被封禁' });
    }

    req.user.role = user.role;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: '登录已过期，请重新登录' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: '无效的认证令牌' });
    }

    console.error('认证中间件错误:', error);
    res.status(500).json({ success: false, message: '认证失败' });
  }
};

// 验证管理员权限
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: '需要管理员权限' });
  }
  next();
};

// 验证超级管理员权限
const superAdminOnly = (req, res, next) => {
  if (req.user.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: '需要超级管理员权限' });
  }
  next();
};

module.exports = { auth, adminOnly, superAdminOnly };
