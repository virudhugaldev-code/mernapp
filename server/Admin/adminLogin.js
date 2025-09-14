// // routes/auth.js
// const express = require('express');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const User = require('../config/userScheme');
// const RefreshToken = require('../config/tokenScheme');

// const router = express.Router();
// const secretKey = process.env.JWT_SECRET_KEY;
// const refreshSecretKey = process.env.JWT_REFRESH_SECRET_KEY;

// // 🔐 Login Route
// router.post('/', async (req, res) => {
//   const { email, password } = req.body;

//   if (typeof email !== 'string' || !email.includes('@')) {
//     return res.status(400).json({ message: 'Invalid email format' });
//   }

//   try {
//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(401).json({ message: 'Invalid credentials 1' });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid credentials 2' });
//     }

//     // ⏳ Role-based expiry
//     const tokenOptions = user.role === 'admin' ? { expiresIn: '30m' } : {};

//     const accessToken = jwt.sign(
//       { email: user.email, role: user.role },
//       secretKey,
//       tokenOptions
//     );
    
//         // 🔑 Create a refresh token (long-lived)
//     const refreshToken = jwt.sign(
//       { email: user.email, role: user.role },
//       refreshSecretKey,
//       { expiresIn: user.role === 'admin' ? '7d' : '3d' } // Admins can have a longer session
//     );
//     await RefreshToken.create({ token: refreshToken, userId: user._id });
//     res
//       .cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, maxAge: 7 * 24 * 60 * 60 * 1000 })
//       .status(200)
//       .json({ message: 'Login successful', accessToken });

//   } catch (err) {
//     console.error('Login error:', err);
//     res.status(500).json({ message: 'Internal server error' });
//   }
// });

// // routes/auth.js (Add this to your existing router)
// // 🔄 Refresh Token Route
// router.post('/refresh', async (req, res) => {
//   const refreshToken = req.cookies.refreshToken;

//   if (!refreshToken) {
//     return res.status(401).json({ message: 'Refresh token not found' });
//   }

//   try {
//     const decoded = jwt.verify(refreshToken, refreshSecretKey);
//     const existingToken = await RefreshToken.findOne({ token: refreshToken, userId: decoded._id });

//     if (!existingToken) {
//         return res.status(401).json({ message: 'Invalid refresh token' });
//     }

//     const newAccessToken = jwt.sign(
//       { email: decoded.email, role: decoded.role },
//       secretKey,
//       { expiresIn: decoded.role === 'admin' ? '30m' : '15m' }
//     );

//     res.status(200).json({ accessToken: newAccessToken });

//   } catch (err) {
//     res.status(401).json({ message: 'Invalid or expired refresh token' });
//   }
// });

// module.exports = router;