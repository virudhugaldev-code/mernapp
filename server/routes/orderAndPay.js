const express = require('express');
const crypto = require('crypto');
const Order = require('../config/orderSchema');
const Razorpay = require('razorpay');
const multer = require('multer');
const upload = multer();
const router = express.Router();
const Product = require('../config/schema');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');


// Create a single Razorpay instance for reuse
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET
});

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.JWT_USER_SECRET_KEY || 'supersecretkey', (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.userId = decoded.id;
    next();
  });
}

// 📦 Verify Stock
router.post('/verify-stock', async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items)) {
            return res.status(400).json({
                isAvailable: false,
                message: "Invalid items payload"
            });
        }

        let errors = [];

        for (const item of items) {
            if (!mongoose.Types.ObjectId.isValid(item.id)) {
                errors.push(`Invalid product ID format: ${item.id}`);
                continue; // skip to next item
            }

            const product = await Product.findById(new mongoose.Types.ObjectId(item.id));
            if (!product) {
                errors.push(`Product not found (ID: ${item.id}).`);
                continue;
            }

            const variant = product.variants.find(v => v._id.toString() === item.variantId);
            if (!variant) {
                errors.push(`Product variant not found for ${product.title}.`);
                continue;
            }

            if (variant.stock < item.qty) {
                errors.push(`Insufficient stock for ${product.title} (${variant.name}).`);
            }
        }

        if (errors.length > 0) {
            return res.json({
                isAvailable: false,
                message: errors.join(" ")
            });
        }

        return res.json({
            isAvailable: true,
            message: 'All items are in stock.'
        });

    } catch (err) {
        console.error('Stock verification error:', err);
        res.status(500).json({
            isAvailable: false,
            message: 'Server error during stock verification.'
        });
    }
});


// 🛒 Create Order (with secure server-side price calculation including offer)
router.post('/create-order',authMiddleware, async (req, res) => {
    const { user, customer, items } = req.body;

    try {
        // FIX: Validate and convert user ID
        if (!mongoose.Types.ObjectId.isValid(user)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        // CRITICAL FIX: Recalculate total amount on the server to prevent price manipulation
        let totalAmount = 0;
        const processedItems = [];

        for (const item of items) {
            if (!mongoose.Types.ObjectId.isValid(item.id)) {
                return res.status(400).json({ message: 'Invalid product ID format' });
            }
            
            const product = await Product.findById(new mongoose.Types.ObjectId(item.id));
            if (!product) {
                return res.status(404).json({ message: `Product not found with ID: ${item.id}` });
            }

            const variant = product.variants.find(v => v._id.toString() === item.variantId);
            if (!variant) {
                return res.status(404).json({ message: `Product variant not found for item: ${item.id}` });
            }

            // FIX: Apply discount if an offer exists and is valid
            const offerPrice = parseInt(product.offer, 10);
            const finalPrice = (offerPrice > 0) ? variant.price * (1 - offerPrice / 100) : variant.price;

            totalAmount += finalPrice * item.qty;
            
            // Push the processed item with the final price to a new array
            processedItems.push({
                productId: new mongoose.Types.ObjectId(item.id),
                variantId: new mongoose.Types.ObjectId(item.variantId),
                title: product.title,
                price: finalPrice, // Use the server-calculated final price
                size: variant.size.code,
                qty: item.qty
            });

        }
        
        const razorpayAmount = (Math.round(totalAmount * 100)); // Razorpay expects amount in paise/cents

        const draft = await Order.create({
            user: new mongoose.Types.ObjectId(user),
            customer,
            items: processedItems, // Save the server-validated items
            totalAmount: totalAmount,
            status: 'created'
        });

        const razorOrder = await razorpay.orders.create({
            amount: razorpayAmount,
            currency: 'INR',
            receipt: `order_rcpt_${draft._id}`
        });

        draft.razorpay_order_id = razorOrder.id;
        await draft.save();

        res.json({
            orderId: draft._id,
            razorpayOrderId: razorOrder.id,
            amount: razorOrder.amount
        });
    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// 💳 Payment Callback with MongoDB Transaction
router.post('/payment/callback', upload.none(), async (req, res) => {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    if (!razorpay_signature || !razorpay_order_id || !razorpay_payment_id) {
        return res.status(400).send({ message: 'Missing callback data' });
    }

    const generated = crypto
        .createHmac('sha256', process.env.RAZORPAY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

    if (generated !== razorpay_signature) {
        return res.status(400).send({ message: 'Invalid signature' });
    }

    const session = await Order.startSession();
    session.startTransaction();

    try {
        const draft = await Order.findOne({ razorpay_order_id }).session(session);
        if (!draft) {
            throw new Error(`Order not found for Razorpay ID: ${razorpay_order_id}`);
        }

        for (const item of draft.items) {
            if (!mongoose.Types.ObjectId.isValid(item.productId)) {
                throw new Error(`Invalid product ID format: ${item.productId}`);
            }
            const product = await Product.findById(new mongoose.Types.ObjectId(item.productId)).session(session);
            
            if (!product) {
                throw new Error(`Product not found: ${item.productId}`);
            }

            const variantIndex = product.variants.findIndex(v => v._id.toString() === item.variantId.toString());
            if (variantIndex === -1) {
                throw new Error(`Variant not found: ${item.variantId}`);
            }

            const variant = product.variants[variantIndex];
            variant.stock -= item.qty;
            await product.save({ session });
        }

        draft.status = 'paid';
        draft.razorpay_payment_id = razorpay_payment_id;
        await draft.save({ session });

        await session.commitTransaction();
        await session.endSession();

        console.log('✅ Payment verified and stock updated');
        res.json({ status: 'success', message: 'Payment verified and stock updated' });

    } catch (err) {
        await session.abortTransaction();
        await session.endSession();
        console.error('❌ Callback error:', err.message);
        res.status(500).send({ message: err.message || 'Server error during payment callback' });
    }
});

// 📦 Get Order by ID
router.get('/api/orders/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).lean();
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;
