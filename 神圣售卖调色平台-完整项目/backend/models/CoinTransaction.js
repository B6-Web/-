const mongoose = require('mongoose');

const coinTransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 0 },
  balance: { type: Number, required: true },
  reason: { type: String, required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
  relatedType: { type: String },
  remark: { type: String }
}, {
  timestamps: true
});

coinTransactionSchema.index({ user: 1, createdAt: -1 });
coinTransactionSchema.index({ type: 1, createdAt: -1 });

module.exports = mongoose.model('CoinTransaction', coinTransactionSchema);
