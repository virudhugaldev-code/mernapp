// models/MonthlyProductStats.js

const mongoose = require('mongoose');

const ProductStatsSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  month: {
    type: String, // Format: "YYYY-MM"
    required: true,
  },
  views: {
    type: Number,
    default: 0,
  },
  orders: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true, // adds createdAt and updatedAt
});

ProductStatsSchema.index({ productId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('ProductStat',ProductStatsSchema);
