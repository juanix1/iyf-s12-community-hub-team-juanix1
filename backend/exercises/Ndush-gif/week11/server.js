require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/database');

// Stop early if a required setting is missing from .env
for (const name of ['MONGODB_URI', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`Error: ${name} is missing. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const app = express();
app.use(express.json());

// ---------- Day 1: test read/write route ----------
const TestItem = mongoose.model(
  'TestItem',
  new mongoose.Schema(
    { message: { type: String, required: [true, 'Message is required'], trim: true } },
    { timestamps: true }
  )
);

// Write: save a test item
app.post('/api/test', async (req, res, next) => {
  try {
    const item = await TestItem.create({ message: req.body.message });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

// Read: get all test items, newest first
app.get('/api/test', async (req, res, next) => {
  try {
    const items = await TestItem.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

// ---------- Day 2: registration ----------
app.use('/api/auth', require('./routes/auth'));

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (must be last)
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ errors: messages });
  }
  console.error(err);
  res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Week 11 challenge server running on http://localhost:${PORT}`);
  });
});
