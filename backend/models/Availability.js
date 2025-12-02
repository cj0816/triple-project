const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Unavailable'], default: 'Available' }
}, { timestamps: true });

module.exports = mongoose.model('Availability', availabilitySchema);