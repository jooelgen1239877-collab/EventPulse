const { body, query } = require('express-validator');

const createEventValidator = [
  body('title').notEmpty().withMessage('title is required'),
  body('description').optional().isString(),
  body('category').notEmpty().withMessage('category is required').isMongoId().withMessage('category must be a valid id'),
  body('city').optional().isString(),
  body('date').isISO8601().withMessage('date must be a valid ISO8601 date'),
  body('capacity').isInt({ min: 1 }).withMessage('capacity must be an integer >= 1'),
  body('location').optional().isString(),
  body('freeTime.start').optional().isString(),
  body('freeTime.end').optional().isString(),
];

// PATCH: same fields but all optional, since it's a partial update
const updateEventValidator = [
  body('title').optional().notEmpty().withMessage('title cannot be empty'),
  body('description').optional().isString(),
  body('category').optional().isMongoId().withMessage('category must be a valid id'),
  body('city').optional().isString(),
  body('date').optional().isISO8601().withMessage('date must be a valid ISO8601 date'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('capacity must be an integer >= 1'),
  body('location').optional().isString(),
];

const listEventsValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
];

module.exports = { createEventValidator, updateEventValidator, listEventsValidator };
