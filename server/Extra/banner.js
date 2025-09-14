const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Banner = require('../config/bannerSchema');

// Define the storage for uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Use an absolute path to the directory
        cb(null, path.join(__dirname, '..', 'banner_uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

const upload = multer({ storage: storage });

// Add a new banner
router.post('/add', upload.single('image'), async (req, res) => {
    try {
        // Count the number of existing banners to determine the new position
        const bannerCount = await Banner.countDocuments();
        
        const newBanner = new Banner({
            image: path.join('banner_uploads', req.file.filename).replace(/\\/g, '/'),
            link: req.body.link,
            position: bannerCount, // Set the position to the end of the list
        });
        
        await newBanner.save();
        console.log('upload of banner success')
        res.status(201).json(newBanner);
    } catch (error) {
        console.log('upload of banner failed')
        res.status(500).json({ error: error.message });
    }
});

// Get all banners
router.get('/', async (req, res) => {
    try {
        const banners = await Banner.find().sort({ position: 1 });
        res.status(200).json(banners);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a specific banner
router.delete('/delete/:id', async (req, res) => {
    try {
        const banner = await Banner.findByIdAndDelete(req.params.id);
        if (!banner) return res.status(404).json({ message: 'Banner not found' });
        fs.unlinkSync(banner.image);
        res.status(200).json({ message: 'Banner deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update banner order
router.put('/reorder', async (req, res) => {
    try {
        const { banners } = req.body;
        if (!banners || !Array.isArray(banners)) {
            return res.status(400).json({ message: 'Invalid request body' });
        }

        const updates = banners.map((banner, index) => {
            return Banner.findByIdAndUpdate(banner._id, { position: index }, { new: true });
        });

        await Promise.all(updates);
        res.status(200).json({ message: 'Banner order updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
