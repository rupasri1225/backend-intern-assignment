'use strict';

/**
 * Custom error class for operational errors.
 * Carries an HTTP status code so the error handler can respond correctly.
 *
 * @example
 * throw new ErrorResponse('User not found', 404);
 */
class ErrorResponse extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ErrorResponse;
