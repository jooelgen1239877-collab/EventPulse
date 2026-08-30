const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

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
// Raw OpenAPI spec, served as plain JSON
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// Swagger UI, loaded from a CDN instead of bundled static assets - this
// avoids relying on serverless platforms (Vercel) correctly serving
// swagger-ui-express's static files, which is unreliable in that environment.
app.get('/api-docs', (req, res) => {
  res.set('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>EventPulse API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>body { margin: 0; }</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        url: '/api-docs.json',
        dom_id: '#swagger-ui',
        presets: [SwaggerUIBundle.presets.apis],
      });
    };
  </script>
</body>
</html>`);
});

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