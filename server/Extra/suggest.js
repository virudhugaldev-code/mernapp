const express = require('express');
const router = express.Router();
const Product = require('../config/schema'); // Update with correct path

// @route   GET /product/suggested?limit=5
// @desc    Get random suggested products
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const products = await Product.aggregate([
      { $sample: { size: limit } } // Randomly pick products
    ]);
    res.json({ products });
  } catch (error) {
    console.error('Error fetching suggested products:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
