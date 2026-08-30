const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// @desc    Health check endpoint - verifies API and DB connection status
// @route   GET /health
// @access  Public
router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState; // 1 = connected
  res.status(200).json({
    status: 'ok',
    message: 'API is running',
    database: dbState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
