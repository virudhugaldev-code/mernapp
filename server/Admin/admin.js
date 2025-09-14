// routes/admin.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const Product = require('../config/schema');
const Order = require('../config/orderSchema');
const Service=require('../config/serviceSchema')
const verifyAdmin = require('../Admin/verifyAdmin');
//login and tokens realted imports
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../config/userScheme');
const RefreshToken = require('../config/tokenScheme');

//env variables
const secretKey = process.env.JWT_SECRET_KEY;
const refreshSecretKey = process.env.JWT_REFRESH_SECRET_KEY;

const router = express.Router();

// 🖼️ Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, `${file.fieldname}-${Date.now()}.${ext}`);
  }
});
const upload = multer({ storage });

// 📦 GET all products
router.get('/products', verifyAdmin, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ➕ Add product
// routes/admin.js

// ➕ Add product (UPDATED)
router.post('/products', verifyAdmin, upload.fields([
   { name: 'images', maxCount: 10 }
]), async (req, res) => {
    try {
        const { title, description, category,offer,variants } = req.body;
      const uploadedFiles = req.files.images;
        if (!title || !description || !category || !variants) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        let images = [];
        if (uploadedFiles && uploadedFiles.length > 0) {
            images = uploadedFiles.map(file => `/uploads/${file.filename}`);
        }

        // IMPORTANT: Parse the 'size' JSON string
        let parsedVariants = [];
        if (variants) {
            try {
                parsedVariants = JSON.parse(variants);
            } catch (e) {
                console.error('Error parsing size JSON:', e);
                return res.status(400).json({ message: 'Invalid variants format' });
            }
        }
        
        const product = new Product({
            title,
            description,
            category,
            offer,
            variants: parsedVariants, // Use the parsed array of objects
            images
        });

        await product.save();
        res.status(201).json({ message: 'Product created', product });
    } catch (err) {
        console.error('Add product error:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// ✏️ Update product (UPDATED)
router.put('/products/:id', verifyAdmin, upload.fields([
  { name: 'title' },
  { name: 'description' },
  { name: 'offer' },
  { name: 'category' },
  { name: 'variants' }
]), async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const { title, description, category, variants,offer } = req.body;

    // IMPORTANT: Parse the 'size' JSON string back into an array of objects
    let parsedVariants = [];
    if (variants) {
      try {
        parsedVariants = JSON.parse(variants);
      } catch (e) {
        console.error('Error parsing size JSON:', e);
        return res.status(400).json({ message: 'Invalid size format' });
      }
    }

    const updateFields = {
      title,
      description,
      offer,
      category,
      variants: parsedVariants // Use the parsed array of size objects
    };
  

    const updated = await Product.findByIdAndUpdate(id, updateFields, { new: true });
    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/products/:id/images', verifyAdmin, upload.fields([
  { name: 'images', maxCount: 10 }
]), async (req, res) => {
  const { id } = req.params;
  const uploadedFiles = req.files.images;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  if (!uploadedFiles || uploadedFiles.length === 0) {
    return res.status(400).json({ message: 'No images provided' });
  }

  try {
    // Find the existing product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Map new file paths
    const newImagePaths = uploadedFiles.map(file => `/uploads/${file.filename}`);
    
    // Add new images and save
    product.images = [...product.images, ...newImagePaths];
    await product.save();

    res.json({ message: 'Images added successfully', product });
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});
// 🗑️ Delete product
router.delete('/products/:id', verifyAdmin, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (Array.isArray(product.images)) {
      for (const imagePath of product.images) {
        const fullPath = path.join(__dirname, '..', imagePath);
        fs.unlink(fullPath, (err) => {
          if (err) {
            console.error(`Failed to delete image file: ${fullPath}`, err);
          } else {
            console.log(`Deleted image file: ${fullPath}`);
          }
        });
      }
    }

    await Product.findByIdAndDelete(id);
    res.json({ message: 'Product and associated images deleted' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// 📦 GET all orders
router.get('/orders', verifyAdmin, async (req, res) => {
  try {
const orders = await Order.find({ status: { $ne: 'created' } }).sort({ createdAt: 1 });    res.status(200).json(orders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// 2. Route to Update an order's status.
router.put('/orders/:orderId/status', verifyAdmin, async (req, res) => {
  const { orderId } = req.params;
  const { status, serviceId, trackingId } = req.body;

  const validStatuses = ['created', 'paid', 'shipped', 'delivered', 'failed', 'cancelled'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid or missing status provided.' });
  }

  try {
    const updateFields = { status };

    if (status === 'shipped') {
      if (!serviceId || !trackingId) {
        return res.status(400).json({ message: 'Service and tracking ID are required for shipping.' });
      }
      updateFields.shipping = {
        service: serviceId,
        trackingId
      };
    }

    // Update the order first
    const order = await Order.findByIdAndUpdate(orderId, updateFields, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    // Use aggregation to fetch order with populated service
    const populatedOrder = await Order.aggregate([
      { $match: { _id: order._id } },
      {
        $lookup: {
          from: 'services',           // collection name in MongoDB
          localField: 'shipping.service',
          foreignField: '_id',
          as: 'shippingService'
        }
      },
      {
        $addFields: {
          'shipping.service': { $arrayElemAt: ['$shippingService', 0] }
        }
      },
      { $project: { shippingService: 0 } } // remove temporary array
    ]);

    res.status(200).json(populatedOrder[0]);
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ message: 'Internal server error.' });
  }
});





// 🔐 Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // ⏳ Role-based expiry
    const tokenOptions = user.role === 'admin' ? { expiresIn: '30m' } : {};

    const accessToken = jwt.sign(
      { email: user.email, role: user.role },
      secretKey,
      tokenOptions
    );
    
        // 🔑 Create a refresh token (long-lived)
    const refreshToken = jwt.sign(
      { email: user.email, role: user.role },
      refreshSecretKey,
      { expiresIn: user.role === 'admin' ? '7d' : '3d' } // Admins can have a longer session
    );
    await RefreshToken.create({ token: refreshToken, userId: user._id });
    res
      .cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, maxAge: 7 * 24 * 60 * 60 * 1000 })
      .status(200)
      .json({ message: 'Login successful', accessToken });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// routes/auth.js (Add this to your existing router)
// 🔄 Refresh Token Route
router.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token not found' });
  }

  try {
    const decoded = jwt.verify(refreshToken, refreshSecretKey);
    const existingToken = await RefreshToken.findOne({ token: refreshToken, userId: decoded._id });

    if (!existingToken) {
        return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = jwt.sign(
      { email: decoded.email, role: decoded.role },
      secretKey,
      { expiresIn: decoded.role === 'admin' ? '30m' : '15m' }
    );

    res.status(200).json({ accessToken: newAccessToken });

  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

// 🚪 Logout Route
router.post('/logout', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) {
    return res.status(400).json({ message: 'No refresh token to logout' });
  }

  try {
    // Revoke the token from the database
    await RefreshToken.deleteOne({ token: refreshToken });
    
    // Clear the HTTP-only cookie
    res.clearCookie('refreshToken');
    
    res.status(200).json({ message: 'Logout successful' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


//adding,deleting and storing services

// 📦 Get all services
router.get('/services', verifyAdmin, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({services});
  } catch (err) {
    console.error('Error fetching services:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ➕ Add a new service
router.post('/services', verifyAdmin, async (req, res) => {
  try {
    const { name, link } = req.body;
    if (!name || !link) return res.status(400).json({ message: 'Name and link are required' });

    const service = new Service({ name, link });
    await service.save();

    res.status(201).json({ message: 'Service created', service });
  } catch (err) {
    console.error('Error creating service:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE a service
router.delete("/services/:id", verifyAdmin, async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: "Service deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete service" });
  }
});

module.exports = router;