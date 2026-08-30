const { validationResult } = require('express-validator');

/**
 * Runs after express-validator rule chains. If validation failed,
 * responds with the app's unified error format instead of calling next().
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => e.msg),
    });
  }
  next();
};

module.exports = validate;
