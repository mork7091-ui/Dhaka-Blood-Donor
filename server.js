require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB সংযোগ
const MONGODB_URI = process.env.MONGODB_URI;
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Error:', err));
}

// ডোনার তথ্য সংরক্ষণের স্কিমা (মহাখালী, মিরপুর, ফার্মগেট ইত্যাদি এলাকার জন্য)
const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bloodGroup: { type: String, required: true },
  area: { type: String, required: true },
  phone: { type: String, required: true },
  lastDonation: { type: String, default: 'কখনো দেননি' },
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const Donor = mongoose.model('Donor', donorSchema);

// সব ডোনার দেখার ও ব্লাড গ্রুপ/এলাকা দিয়ে ফিল্টার করার API
app.get('/api/donors', async (req, res) => {
  try {
    const { bloodGroup, area } = req.query;
    const filter = {};
    if (bloodGroup && bloodGroup !== 'all') filter.bloodGroup = bloodGroup;
    if (area && area !== 'all') filter.area = area;

    const donors = await Donor.find(filter).sort({ createdAt: -1 });
    res.json(donors);
  } catch (err) {
    res.status(500).json({ error: 'ডোনার লিস্ট লোড করতে সমস্যা হয়েছে' });
  }
});

// নতুন ডোনার যুক্ত করার API
app.post('/api/donors', async (req, res) => {
  try {
    const newDonor = new Donor(req.body);
    await newDonor.save();
    res.status(201).json(newDonor);
  } catch (err) {
    res.status(400).json({ error: 'সঠিক তথ্য দিন' });
  }
});

// ওয়েবসাইটের মূল পেজ পাঠানো
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
