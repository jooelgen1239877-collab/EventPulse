const { body } = require('express-validator');

const categoryValidator = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').optional().isString(),
];

module.exports = { categoryValidator };
