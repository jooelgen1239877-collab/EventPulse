require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Socket.IO will be initialized here in Task 5

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`EventPulse API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
};

start();

module.exports = server;
