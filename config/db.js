const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the URI provided in environment variables.
 * Throws on failure so callers (server.js locally, api/index.js on Vercel)
 * can decide how to handle it - a serverless function must not call
 * process.exit(), which would abruptly kill the invocation.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;