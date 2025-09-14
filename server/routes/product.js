// routes/product.js
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../config/schema');
const ProductStat = require('../config/statScheme');
const moment = require('moment'); // Ensure you have moment.js installed

const router = express.Router();

// GET /product
router.get('/', async (req, res) => {
  let filter = {};
  if (req.query.search) filter.title = new RegExp(req.query.search, 'i');
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;

  let sort = {};

  // Handle sort option
  switch (req.query.sort) {
    case 'nameAsc':
      sort = { title: 1 };
      break;
    case 'nameDesc':
      sort = { title: -1 };
      break;
    case 'priceAsc':
      sort = { "variants.price": 1 };
      break;
    case 'priceDesc':
      sort = { "variants.price": -1 };
      break;
    case 'moqAsc':
      sort = { "variants.stock": 1 };
      break;
    case 'moqDesc':
      sort = { "variants.stock": -1 };
      break;
    default:
      sort = { createdAt: -1 }; // default newest first
  }

  try {
    const products = await Product.find(filter).sort(sort);
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});


// 🔍 Get product by ID
router.get('/:id', async (req, res) => {
  const id = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid product ID format' });
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
        // 👇 Get current month in format "YYYY-MM"
    const currentMonth = moment().format('YYYY-MM');

    // 👇 Update or create ProductStat document for this product & month
    await ProductStat.findOneAndUpdate(
      { productId: product._id, month: currentMonth },
      {
        $inc: { views: 1 },
        $setOnInsert: {
          productName: product.title // assuming it's product.name
        }
      },
      { upsert: true, new: true }
    );
    res.status(200).json(product);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /product/stats/monthly
router.get('/stats/monthly', async (req, res) => {
  try {
    const stats = await ProductStat.find()
      .populate('productId', 'title')
      .sort({ month: 1 });

    // ✅ aggregated version
    const monthlyViews = {};
    const monthlyOrders = {};
    const aggregated = {};

    for (const stat of stats) {
      const month = stat.month;

      // --- Views ---
      if (!monthlyViews[month]) monthlyViews[month] = 0;
      monthlyViews[month] += stat.views || 0;

      // --- Orders ---
      if (!monthlyOrders[month]) monthlyOrders[month] = 0;
      monthlyOrders[month] += stat.orders || 0;

      // --- Top Viewed ---
      if (stat.productId && stat.productId.title) {
        const id = stat.productId._id;
        const title = stat.productId.title;

        if (!aggregated[id]) {
          aggregated[id] = { name: title, views: 0 };
        }
        aggregated[id].views += stat.views;
      }
    }

    const viewData = Object.entries(monthlyViews).map(([month, views]) => ({ date: month, views }));
    const orderData = Object.entries(monthlyOrders).map(([month, orders]) => ({ date: month, orders }));
    const topViewed = Object.values(aggregated)
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    res.json({ viewData, orderData, topViewed });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});



module.exports = router;