/**
 * Operational error carrying an HTTP status code.
 * Throw this from controllers/services; the central error handler
 * will use statusCode + message to build the response.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
