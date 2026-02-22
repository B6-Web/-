const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // QQ登录信息
  qqOpenId: { type: String, unique: true, sparse: true },
  qqUnionId: { type: String },

  // 基本信息
  nickname: { type: String, required: true },
  avatar: { type: String, default: '/default-avatar.png' },
  email: { type: String },
  phone: { type: String },

  // 账号安全
  password: { type: String },
  lastLoginIp: { type: String },
  lastLoginTime: { type: Date },

  // 金币系统
  coins: { type: Number, default: 100, min: 0 },
  frozenCoins: { type: Number, default: 0 },
  totalRecharge: { type: Number, default: 0 },
  totalWithdraw: { type: Number, default: 0 },

  // 等级系统
  level: { type: Number, default: 1 },
  exp: { type: Number, default: 0 },

  // 权限角色: user, admin, superadmin
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },

  // 状态
  status: { type: String, enum: ['active', 'banned', 'inactive'], default: 'active' },

  // 统计
  uploadCount: { type: Number, default: 0 },
  downloadCount: { type: Number, default: 0 },
  taskCompleteCount: { type: Number, default: 0 },

  // 连续签到
  consecutiveSignIn: { type: Number, default: 0 },
  lastSignInDate: { type: Date },

  // 邀请系统
  inviteCode: { type: String, unique: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  inviteCount: { type: Number, default: 0 },

  // 提现信息
  withdrawInfo: {
    alipayAccount: String,
    alipayName: String,
    wechatAccount: String,
    wechatName: String
  }
}, {
  timestamps: true
});

// 索引
userSchema.index({ qqOpenId: 1 });
userSchema.index({ inviteCode: 1 });
userSchema.index({ role: 1, status: 1 });

// 生成邀请码
userSchema.pre('save', async function(next) {
  if (!this.inviteCode) {
    this.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// 密码加密
userSchema.pre('save', async function(next) {
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

// 验证密码
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// 检查是否为管理员
userSchema.methods.isAdmin = function() {
  return this.role === 'admin' || this.role === 'superadmin';
};

// 检查是否为超级管理员
userSchema.methods.isSuperAdmin = function() {
  return this.role === 'superadmin';
};

// 增加金币
userSchema.methods.addCoins = async function(amount, reason, session = null) {
  this.coins += amount;
  if (session) {
    await this.save({ session });
  } else {
    await this.save();
  }

  // 记录流水
  await mongoose.model('CoinTransaction').create([{
    user: this._id,
    type: amount > 0 ? 'income' : 'expense',
    amount: Math.abs(amount),
    balance: this.coins,
    reason: reason,
    createdAt: new Date()
  }], { session });

  return this.coins;
};

module.exports = mongoose.model('User', userSchema);
