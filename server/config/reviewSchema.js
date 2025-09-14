// config/reviewSchema.js
const mongoose = require('mongoose');

// config/reviewSchema.js
const reviewSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true }, // ✅ add this
  rating:   { type: Number, min: 1, max: 5, required: true },
  review:   { type: String, minlength: 20, required: true },
  createdAt:{ type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', reviewSchema);
