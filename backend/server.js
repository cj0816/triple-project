
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');
const Service = require('./models/Service');
const Appointment = require('./models/Appointment');
const Availability = require('./models/Availability');
const Notification = require('./models/Notification');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001; // Changed to 5001
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/salon_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Helper to map _id to id
const mapId = (obj) => {
  if (!obj) return obj;
  const { _id, ...rest } = obj.toObject ? obj.toObject() : obj;
  return { id: _id, ...rest };
};

// --- Routes ---

// Auth
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password });
    if (user) {
      if (user.status === 'Blocked') {
        return res.status(403).json({ message: 'Your account has been blocked.' });
      }
      res.json(mapId(user));
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Services
app.get('/api/services', async (req, res) => {
  const services = await Service.find();
  res.json(services.map(mapId));
});

app.post('/api/services', async (req, res) => {
  const service = new Service(req.body);
  await service.save();
  res.json(mapId(service));
});

app.put('/api/services/:id', async (req, res) => {
  await Service.findByIdAndUpdate(req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/services/:id', async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Staff
app.get('/api/staff', async (req, res) => {
  const staff = await User.find({ role: 'staff' });
  res.json(staff.map(mapId));
});

app.post('/api/staff', async (req, res) => {
  const staff = new User({ ...req.body, role: 'staff', password: 'password123' }); 
  await staff.save();
  res.json(mapId(staff));
});

app.put('/api/staff/:id', async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, req.body);
  res.json({ success: true });
});

// Clients
app.get('/api/clients', async (req, res) => {
  const clients = await User.find({ role: 'client' });
  res.json(clients.map(mapId));
});

app.put('/api/users/:id/status', async (req, res) => {
  const { status } = req.body;
  await User.findByIdAndUpdate(req.params.id, { status });
  res.json({ success: true });
});

app.put('/api/users/:id/profile', async (req, res) => {
  const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(mapId(updated));
});

// Appointments
app.get('/api/appointments', async (req, res) => {
  const { userId, role } = req.query;
  let query = {};
  if (role === 'client') query.clientId = userId;
  if (role === 'staff') query.staffId = userId;
  
  const appointments = await Appointment.find(query);
  res.json(appointments.map(mapId));
});

app.post('/api/appointments', async (req, res) => {
  const apt = new Appointment({ ...req.body, status: 'Pending' });
  await apt.save();
  res.json(mapId(apt));
});

app.put('/api/appointments/:id', async (req, res) => {
  await Appointment.findByIdAndUpdate(req.params.id, req.body);
  res.json({ success: true });
});

// Availability
app.get('/api/availability', async (req, res) => {
  const { staffId } = req.query;
  const avail = await Availability.find({ staffId });
  res.json(avail.map(mapId));
});

app.post('/api/availability', async (req, res) => {
  const avail = new Availability(req.body);
  await avail.save();
  res.json(mapId(avail));
});

app.put('/api/availability/:id', async (req, res) => {
  await Availability.findByIdAndUpdate(req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/availability/:id', async (req, res) => {
  await Availability.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Notifications
app.get('/api/notifications', async (req, res) => {
  const { userId } = req.query;
  const notifs = await Notification.find({ userId }).sort({ createdAt: -1 });
  res.json(notifs.map(mapId));
});

app.put('/api/notifications/:id/read', async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  res.json({ success: true });
});

// Analytics
app.get('/api/analytics', async (req, res) => {
  const revenue = 1000; // Mock, requires aggregation pipeline for real data
  const bookings = await Appointment.countDocuments();
  res.json({
    totalBookings: bookings,
    totalRevenue: revenue,
    revenue: [], 
    servicePopularity: []
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));