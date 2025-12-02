
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'], 
    default: 'Pending' 
  },
  price: { type: Number, required: true },
  notes: { type: String },
  review: {
    rating: Number,
    comment: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
