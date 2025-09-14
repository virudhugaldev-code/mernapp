require('dotenv').config({ path: './config/.env' });

// 🌐 Core Modules
const path = require('path');

// 📦 Third-Party Modules
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 🗂️ Local Modules
const adminRouter = require('./Admin/admin');
// const authRouter = require('./Admin/adminLogin');
const OrderAndPay = require('./routes/orderAndPay');
const productRouter = require('./routes/product');
const userAuth = require('./routes/userlogin');
const SuggestProduct = require('./Extra/suggest');
const RelatedProduct = require('./Extra/related');
const Banners=require('./Extra/banner');
const reviews=require('./Extra/review');
const category=require('./Extra/category');

// 🚀 App Setup
const app = express();
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/banner_uploads', express.static(path.join(__dirname, 'banner_uploads')));
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🛠️ Database Connection
const serverStart = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/virudhugal');
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB', err);
  }
};
serverStart();

// 📌 Routes
app.use('/user', userAuth);
app.use('/suggest', SuggestProduct);
app.use('/related', RelatedProduct);
app.use('/banners',Banners);
app.use('/reviews',reviews);
app.use('/categories',category);
app.use('/product', productRouter);
app.use('/order', OrderAndPay);
app.use('/admin', adminRouter);

// 🏠 Root Endpoint
app.get('/', (req, res) => {
  console.log('🌐 Server is serving');
  res.send({ message: 'success' });
});

// 🚦 Start Server
app.listen(8000, () => {
  console.log('🚀 App running at port 8000');
});