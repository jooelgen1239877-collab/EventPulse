const { Server } = require('socket.io');

let io;

/**
 * Initializes Socket.IO on the given HTTP server. Call once from server.js.
 */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN || '*' },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Attendees join the room for the event they want live updates for
    socket.on('joinEvent', (eventId) => {
      if (!eventId) return;
      socket.join(`event_${eventId}`);
      socket.emit('joinedEvent', { eventId });
    });

    socket.on('leaveEvent', (eventId) => {
      if (!eventId) return;
      socket.leave(`event_${eventId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Returns the initialized Socket.IO instance. Throws if called before initSocket.
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initSocket(server) first.');
  }
  return io;
};

module.exports = { initSocket, getIO };
