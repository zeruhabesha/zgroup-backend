const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true },
  name: { type: String },
  picture: { type: String }, // Changed 'avatar' to 'picture' for consistency with Google payload
  createdAt: { type: Date, default: Date.now }
  // You can add other fields like roles, preferences, etc.
});

module.exports = mongoose.model('User', userSchema);