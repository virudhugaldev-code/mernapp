const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
   user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // 'User' is the name of your User model
    required: true // An order must belong to a user
  },
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    zip: String
  },
 items: [
  {
    productId: mongoose.Schema.Types.ObjectId,
    variantId: mongoose.Schema.Types.ObjectId,
    title: String,
    price: Number,
    size: String,
    qty: Number
  }
],
  totalAmount: Number,
  status: {
    type: String,
    enum: ['created', 'paid', 'failed', 'cancelled','shipped','delivered'],
    default: 'created'
  },
  razorpay_order_id: String,
  razorpay_payment_id: String,
  razorpay_signature: String,
  shipping: {
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' }, // reference
  trackingId: { type: String }
}
,
  attempts: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
},{timestamps:true});

// TTL index that expires only 'created' orders after 24 hours
orderSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 86400,
    partialFilterExpression: { status: 'created' }
  }
);

module.exports = mongoose.model('Order', orderSchema);
