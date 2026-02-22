const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // 订单号
  orderNo: { type: String, unique: true, required: true, index: true },

  // 用户
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // 订单类型: recharge-充值, unlock-解锁资源, withdraw-提现
  type: { 
    type: String, 
    enum: ['recharge', 'unlock', 'withdraw', 'task'], 
    required: true 
  },

  // 金额/金币
  amount: { type: Number, required: true },
  coins: { type: Number },

  // 状态
  status: { 
    type: String, 
    enum: ['pending', 'paid', 'processing', 'completed', 'cancelled', 'refunded'], 
    default: 'pending' 
  },

  // 关联资源(解锁类型)
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource' },

  // 支付信息
  payment: {
    method: { type: String, enum: ['alipay', 'wechat', 'qq', 'coins'] },
    qrCode: String,
    proofImage: String,
    paidAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    remark: String
  },

  // 提现信息
  withdrawInfo: {
    method: { type: String, enum: ['alipay', 'wechat'] },
    account: String,
    realName: String,
    fee: { type: Number, default: 0.5 }
  },

  // 任务信息
  taskInfo: {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    completedAt: Date,
    proof: String
  },

  // 处理记录
  processLogs: [{
    action: String,
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
    remark: String
  }],

  // 过期时间
  expireAt: { type: Date },

  // 客户端信息
  clientInfo: {
    ip: String,
    userAgent: String
  }
}, {
  timestamps: true
});

// 索引
orderSchema.index({ user: 1, type: 1, createdAt: -1 });
orderSchema.index({ status: 1, type: 1 });
orderSchema.index({ orderNo: 1 });
orderSchema.index({ createdAt: -1 });

// 生成订单号
orderSchema.pre('save', async function(next) {
  if (!this.orderNo) {
    const date = new Date();
    const prefix = this.type === 'recharge' ? 'R' : 
                   this.type === 'withdraw' ? 'W' : 
                   this.type === 'unlock' ? 'U' : 'T';
    const timestamp = date.getTime().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    this.orderNo = `${prefix}${timestamp}${random}`;
  }

  // 设置过期时间(24小时)
  if (!this.expireAt && this.status === 'pending') {
    this.expireAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }

  next();
});

module.exports = mongoose.model('Order', orderSchema);
