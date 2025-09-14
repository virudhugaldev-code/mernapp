// config/refreshTokenScheme.js
const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true, // Ensures no duplicate tokens are saved
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User collection
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '7d', // Automatically deletes the token after 7 days
  }
});

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);