// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../config/userScheme');
const Order = require('../config/orderSchema'); 
const Service=require('../config/serviceSchema');
const RefreshToken = require('../config/tokenScheme');

const router = express.Router();

// A simple in-memory store for OTPs. In a production app, use Redis or a database.
const otpStore = new Map();

// Nodemailer transporter setup
const transporter = nodemailer.createTransport({
    service: 'gmail', // Use your email provider here
    auth: {
        user: process.env.EMAIL_USER, // Your email address
        pass: process.env.EMAIL_PASS, // Your app password
    },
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

// ✅ Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        // Find the user by the ID from the authenticated token
        const user = await User.findById(req.userId).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(user);

    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ message: 'Server error' });
    }
});
// ✅ Update user profile
router.post('/profile', authMiddleware, async (req, res) => {
    try {
        const { name,phone, address,city,zip } = req.body;
        
        // Find the user by the ID from the authenticated token
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update the user's details
        user.name = name || user.name;
        user.phone=phone || user.phone;
        user.address = address || user.address;
        user.city = city || user.city;
        user.zip = zip || user.zip;

        // Save the updated user
        await user.save();
        
        // Return the updated user object (excluding the password)
        const updatedUser = await User.findById(req.userId).select('-password');
        res.status(200).json(updatedUser);

    } catch (err) {
        console.error('Profile update error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});


// ✅ Get user orders
// New backend code for fetching orders
// Example in your backend route file
router.get('/orders', authMiddleware, async (req, res) => {
  try {
    console.log('Fetching orders for userId:', req.userId); 
    const orders = await Order.find({ 
      user: req.userId,
      // Fetch orders with any of these statuses
      status: { $in: ['paid', 'shipped', 'delivered'] }
    })
    .sort({ createdAt: -1 })
    .populate({
      path: 'shipping.service',
      select: 'name link'
    })
    .lean();
    // Map orders to include service info for frontend
    const ordersWithService = orders.map(order => ({
      ...order,
      service: order.shipping?.service ? {
        name: order.shipping.service.name,
        // The link from the DB (e.g., https://service.com/track?id={trackingId})
        link: order.shipping.service.link, 
        trackingId: order.shipping.trackingId
      } : null
    }));

    res.json(ordersWithService);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



// ✅ Sign Up
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        
        const storedData = otpStore.get(email);
        if (!storedData || !storedData.verified || storedData.name !== name) {
            return res.status(403).json({ message: 'Email not verified. Please request and verify an OTP first.' });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            otpStore.delete(email);
            return res.status(400).json({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({ name, email, password: hashedPassword });
        await user.save();

        // 🔑 Create a short-lived access token
        const accessToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_USER_SECRET_KEY || 'supersecretkey',
            { expiresIn: '30m' }
        );
        
        // 🔑 Create a long-lived refresh token
        const refreshToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_REFRESH_SECRET_KEY || 'refreshsecretkey',
            { expiresIn: '30d' }
        );

        // Save the refresh token to the database
        await RefreshToken.create({ token: refreshToken, userId: user._id });

        // Set the refresh token as a secure, HTTP-only cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });
         otpStore.delete(email); // Clean up OTP after successful signup
        res.status(201).json({
            accessToken, // Send the accessToken to the client
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });

    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ message: 'Server error during signup' });
    }
});

// ✅ Log In
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // 🔑 Create short-lived access token
        const accessToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_USER_SECRET_KEY , // Use your specific user secret key
            { expiresIn: '20m' } // Access token expires in 30 minutes
        );
   
        // 🔑 Create long-lived refresh token
        const refreshToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_REFRESH_SECRET_KEY , // Use your specific refresh secret key
            { expiresIn: '30d' } // Refresh token expires in 30 days
        );

        // Save the refresh token to the database
        await RefreshToken.create({ token: refreshToken, userId: user._id });

        // Set the refresh token as an HTTP-only cookie
        // 'httpOnly': Prevents client-side JavaScript from accessing the cookie.
        // 'secure': Ensures the cookie is only sent over HTTPS. (Important in production)
        // 'maxAge': Sets the cookie's expiration to match the refresh token's expiry (30 days in milliseconds).
        res.cookie('refreshToken', refreshToken, {
            httpOnly: false,
            secure: process.env.NODE_ENV === 'production', // Use secure: true in production
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds
        });

        // Send the access token and user info in the response body
        res.json({
            accessToken, // Send the accessToken to the client
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });

    } catch (err) {
        console.error('Login error:', err); // Use a more specific error message
        res.status(500).json({ message: 'Server error during login' });
    }
});
 
// ✅ New Logout Route
router.post('/logout', async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    // Always attempt to clear the cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    // If no token is sent, user is already "logged out"
    if (!refreshToken) {
      return res.status(200).json({ message: 'Logout successful' });
    }

    // Try decoding the token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET_KEY || 'refreshsecretkey');
    } catch (err) {
      // Token invalid/expired — treat as already logged out
      return res.status(200).json({ message: 'Logout successful' });
    }

    // Delete refresh token from DB (if exists)
    try {
      await RefreshToken.deleteOne({ token: refreshToken, userId: decoded.id });
    } catch (dbErr) {
      console.error('DB error during logout:', dbErr);
      // Still proceed — cookie already cleared
    }

    return res.status(200).json({ message: 'Logout successful' });
  } catch (err) {
    console.error('Unexpected logout error:', err);
    // Cookie already cleared, so frontend can continue safely
    return res.status(200).json({ message: 'Logout successful' });
  }
});




// 🔄 Refresh Token Route
router.post('/refresh', async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    
    if (!refreshToken) {
        return res.status(401).json({ message: 'Refresh token not found' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET_KEY || 'refreshsecretkey');
        const existingToken = await RefreshToken.findOne({ token: refreshToken, userId: decoded.id });
        
        if (!existingToken) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }
        
        const newAccessToken = jwt.sign(
            { id: decoded.id, role: decoded.role },
            process.env.JWT_USER_SECRET_KEY || 'supersecretkey',
            { expiresIn: '30m' }
        );
        
        res.status(200).json({ accessToken: newAccessToken });
        
    } catch (err) {
        res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
});

//otp controls

router.post('/request-otp', async (req, res) => {
    const { name, email } = req.body;

    if (!email || !name) {
        return res.status(400).json({ message: 'Name and email are required' });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = Date.now() + 5 * 60 * 1000; // OTP valid for 5 minutes

        otpStore.set(email, { otp, expiresAt, name });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Your OTP for Sign Up',
            html: `<p>Hello ${name},</p><p>Your One-Time Password (OTP) is: <strong>${otp}</strong></p><p>This code is valid for 5 minutes.</p>`,
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'OTP sent to email' });

    } catch (err) {
        console.error('OTP request error:', err);
        res.status(500).json({ message: 'Failed to send OTP' });
    }
});

// ✅ New Route to Verify OTP
router.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const storedData = otpStore.get(email);

    if (!storedData || storedData.otp !== otp) {
        return res.status(401).json({ message: 'Invalid OTP' });
    }

    if (storedData.expiresAt < Date.now()) {
        otpStore.delete(email); // Clean up expired OTP
        return res.status(401).json({ message: 'OTP has expired' });
    }

    // Mark the email as verified and store the password in the temporary store
    otpStore.set(email, { ...storedData, verified: true });
    res.status(200).json({ message: 'OTP verified successfully' });
});

module.exports = router;