// models/Banner.js
const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
    image: { type: String, required: true },
    link: { type: String },
    // Add this new field to store the banner's position in the list
    position: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Banner', bannerSchema);