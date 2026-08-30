/**
 * Vercel serverless entry point.
 * Unlike server.js (used for local development, which calls app.listen()),
 * this file exports the Express app directly so Vercel's Node runtime can
 * invoke it as a request handler on every incoming request.
 * The DB connection is established once and cached across warm invocations.
 */
const app = require('../app');
const connectDB = require('../config/db');

let isConnected = false;

module.exports = async (req, res) => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
  return app(req, res);
};