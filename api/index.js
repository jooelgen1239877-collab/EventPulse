/**
 * Vercel serverless entry point.
 * Unlike server.js (used for local development, which calls app.listen()),
 * this file exports the Express app directly so Vercel's Node runtime can
 * invoke it as a request handler on every incoming request.
 * The DB connection is established once and cached across warm invocations.
 */
const mongoose = require('mongoose');
const app = require('../app');
const connectDB = require('../config/db');

module.exports = async (req, res) => {
  // Check the real connection state (1 = connected) instead of a boolean flag,
  // since a warm serverless container can have a stale/dropped connection
  // even though a previous invocation successfully connected.
  if (mongoose.connection.readyState !== 1) {
    await connectDB();
  }
  return app(req, res);
};