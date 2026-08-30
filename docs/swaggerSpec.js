/**
 * Manually-defined OpenAPI 3.0 specification for EventPulse API.
 * Served via swagger-ui-express at /api-docs.
 */
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'EventPulse API',
    version: '1.0.0',
    description:
      'REST API for managing events, registrations, categories and real-time announcements.',
  },
  servers: [
    { url: '/', description: 'Current server' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errors: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['Health'],
        security: [],
        responses: { 200: { description: 'API status' } },
      },
    },
    '/api/auth/register': {
      post: {
        summary: 'Register a new user',
        tags: ['Auth'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['admin', 'attendee'] },
                  phone: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'User registered' }, 409: { description: 'Email already exists' } },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'Login',
        tags: ['Auth'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: { email: { type: 'string' }, password: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/api/auth/me': {
      get: {
        summary: 'Get authenticated user profile',
        tags: ['Auth'],
        responses: { 200: { description: 'Current user' }, 401: { description: 'Not authorized' } },
      },
    },
    '/api/categories': {
      get: {
        summary: 'List categories',
        tags: ['Categories'],
        security: [],
        responses: { 200: { description: 'List of categories' } },
      },
      post: {
        summary: 'Create a category (admin only)',
        tags: ['Categories'],
        responses: { 201: { description: 'Category created' }, 403: { description: 'Forbidden' } },
      },
    },
    '/api/events': {
      get: {
        summary: 'List events with filtering, search, sorting, pagination',
        tags: ['Events'],
        security: [],
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'city', in: 'query', schema: { type: 'string' } },
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Full-text search' },
          { name: 'sort', in: 'query', schema: { type: 'string' }, description: 'e.g. -date or title' },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Paginated list of events' } },
      },
      post: {
        summary: 'Create an event (admin only)',
        tags: ['Events'],
        responses: { 201: { description: 'Event created' }, 400: { description: 'Validation failed' } },
      },
    },
    '/api/events/{id}': {
      get: {
        summary: 'Get a single event',
        tags: ['Events'],
        security: [],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Event details' }, 404: { description: 'Not found' } },
      },
      patch: {
        summary: 'Update an event (admin only)',
        tags: ['Events'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Event updated' } },
      },
      delete: {
        summary: 'Delete an event (admin only)',
        tags: ['Events'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Event deleted' } },
      },
    },
    '/api/events/{id}/register': {
      post: {
        summary: 'Register for an event (attendee only)',
        tags: ['Registration'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          201: { description: 'Registered successfully' },
          400: { description: 'Event is full' },
          409: { description: 'Already registered' },
        },
      },
      delete: {
        summary: 'Cancel registration (attendee only)',
        tags: ['Registration'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Registration cancelled' }, 404: { description: 'Not registered' } },
      },
    },
    '/api/events/{id}/attendees': {
      get: {
        summary: 'List attendees for an event (admin only)',
        tags: ['Registration'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'List of attendees' } },
      },
    },
    '/api/events/{id}/status': {
      get: {
        summary: 'Get seats/capacity status for an event',
        tags: ['Registration'],
        security: [],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Capacity status' } },
      },
    },
    '/api/events/{id}/announcements': {
      get: {
        summary: 'Get announcement history for an event',
        tags: ['Announcements'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'List of announcements' } },
      },
    },
    '/api/announcements': {
      post: {
        summary: 'Create and broadcast an announcement (admin only)',
        tags: ['Announcements'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['eventId', 'message'],
                properties: { eventId: { type: 'string' }, message: { type: 'string' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Announcement sent' } },
      },
    },
  },
};

module.exports = swaggerSpec;
