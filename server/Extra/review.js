// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const User = require("../config/userScheme");
const Review = require('../config/reviewSchema');

// routes/reviewRoutes.js (POST route)

router.post("/", async (req, res) => {
  try {
    const { productId, userId, rating, review } = req.body;

    // ✅ fetch user from DB
    const user = await User.findById(userId).select("name");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const newReview = new Review({
      productId,
      userId,
      userName: user.name, // ✅ get real name from DB
      rating,
      review,
    });

    await newReview.save();
    res.status(201).json(newReview);
  } catch (err) {
    console.error("Review save error:", err);
    res.status(500).json({ message: "Server error" });
  }
});



// GET: Fetch reviews for a product
router.get('/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
