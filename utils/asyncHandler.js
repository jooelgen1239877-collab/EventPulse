/**
 * Wraps an async controller function so any rejected promise / thrown error
 * is forwarded to Express's error-handling middleware via next(err).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
