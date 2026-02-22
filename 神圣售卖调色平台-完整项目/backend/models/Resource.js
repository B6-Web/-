const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  // 基本信息
  title: { type: String, required: true, trim: true },
  description: { type: String },
  category: { 
    type: String, 
    required: true,
    enum: ['ae', 'color', 'effect', 'transition', 'overlay', 'tutorial', 'other']
  },
  tags: [{ type: String }],

  // 文件信息
  coverImage: { type: String, required: true },
  previewImages: [{ type: String }],
  previewVideo: { type: String },

  // 下载方式
  downloadType: { 
    type: String, 
    enum: ['online', 'pan', 'both'], 
    default: 'both' 
  },
  onlineFiles: [{
    name: String,
    url: String,
    size: Number,
    mimeType: String
  }],
  panUrl: { type: String },
  panCode: { type: String },

  // 价格和限制
  coins: { type: Number, required: true, min: 0, default: 0 },
  isFree: { type: Boolean, default: false },
  vipOnly: { type: Boolean, default: false },

  // 统计
  views: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  favorites: { type: Number, default: 0 },

  // 发布者
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String },

  // 状态
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'offline'], 
    default: 'pending' 
  },

  // 审核信息
  reviewInfo: {
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    reason: String
  },

  // 推荐排序
  sortOrder: { type: Number, default: 0 },
  isHot: { type: Boolean, default: false },
  isRecommend: { type: Boolean, default: false },

  // 元数据
  fileCount: { type: Number, default: 0 },
  totalSize: { type: Number, default: 0 },
  resolution: { type: String },
  duration: { type: String },
  format: { type: String }
}, {
  timestamps: true
});

// 索引
resourceSchema.index({ category: 1, status: 1, createdAt: -1 });
resourceSchema.index({ author: 1, status: 1 });
resourceSchema.index({ coins: 1, status: 1 });
resourceSchema.index({ isHot: 1, sortOrder: -1 });
resourceSchema.index({ title: 'text', description: 'text', tags: 'text' });

// 增加浏览量
resourceSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// 增加下载量
resourceSchema.methods.incrementDownloads = function() {
  this.downloads += 1;
  return this.save();
};

module.exports = mongoose.model('Resource', resourceSchema);
