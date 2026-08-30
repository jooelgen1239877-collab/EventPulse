const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

// Core middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Root route - quick sanity check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'EventPulse API is running' });
});

// Routes will be mounted here in later tasks:
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/events', require('./routes/eventRoutes'));
// app.use('/api/categories', require('./routes/categoryRoutes'));
// app.use('/api/announcements', require('./routes/messageRoutes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

module.exports = app;
