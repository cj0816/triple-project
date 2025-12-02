
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, 
  role: { type: String, enum: ['admin', 'staff', 'client'], default: 'client' },
  avatar: { type: String },
  status: { type: String, enum: ['Active', 'Blocked'], default: 'Active' },
  specialties: [{ type: String }], 
  rating: { type: Number, default: 5.0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
