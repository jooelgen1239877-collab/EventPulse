const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./docs/swaggerSpec');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const eventRoutes = require('./routes/eventRoutes');
const messageRoutes = require('./routes/messageRoutes');
const healthRoutes = require('./routes/healthRoutes');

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
  res.json({ success: true, message: 'EventPulse API is running', docs: '/api-docs' });
});

// Health check (Task 7)
app.use('/health', healthRoutes);

// API documentation (Task 7)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Main routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/announcements', messageRoutes);

// 404 handler
app.use(notFound);

// Central error handler (Task 6) - must be last
app.use(errorHandler);

module.exports = app;
