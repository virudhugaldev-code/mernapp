const express = require('express');
const router = express.Router();
const Product = require('../config/schema'); // Update with correct path
// GET /product/related?category=Electronics&limit=5
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const category = req.query.category;

    if (!category) {
      return res.status(400).json({ message: 'Category query parameter is required' });
    }

    const relatedProducts = await Product.aggregate([
      { $match: { category } },       // Only products in the given category
      { $sample: { size: limit } }    // Randomly pick up to `limit` documents
    ]);

    res.json({ products: relatedProducts });
  } catch (error) {
    console.error('Error fetching related products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;