const mongoose = require('mongoose');

// Define the variant schema directly in the same file
const variantSchema = new mongoose.Schema({
  size: {
    code: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  }
}, 
   { _id: true }
);

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true
  },
  offer: String,
category: {
  type: String,
  index: true,
  trim: true
},
  images: {
    type: [String],
    default: []
  },
  // Embed the variant schema as an array of sub-documents
  variants: [variantSchema],
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true 
  }
});

module.exports = mongoose.model('Product', productSchema);