const { body } = require('express-validator');

const createAnnouncementValidator = [
  body('eventId').notEmpty().withMessage('eventId is required').isMongoId().withMessage('eventId must be a valid id'),
  body('message').trim().notEmpty().withMessage('message is required'),
];

module.exports = { createAnnouncementValidator };
