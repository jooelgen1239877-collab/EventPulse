require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./utils/socket');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Task 5: attach Socket.IO to the same HTTP server
initSocket(server);

const start = async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`EventPulse API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    });
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

start();

module.exports = server;