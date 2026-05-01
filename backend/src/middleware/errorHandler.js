'use strict';

const ErrorResponse = require('../utils/errorResponse');

/**
 * Centralized error handler — must be registered last in Express.
 * Normalizes Mongoose, JWT, and operational errors into a consistent shape.
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (process.env.NODE_ENV !== 'test') {
    console.error(err.stack);
  }

  let error = { ...err, message: err.message };

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = new ErrorResponse(`Invalid value for field: ${err.path}`, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new ErrorResponse(messages.join(', '), 400);
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new ErrorResponse(`${field} is already in use`, 409);
  }

  // JWT invalid
  if (err.name === 'JsonWebTokenError') {
    error = new ErrorResponse('Invalid token. Please log in again.', 401);
  }

  // JWT expired
  if (err.name === 'TokenExpiredError') {
    error = new ErrorResponse('Your session has expired. Please log in again.', 401);
  }

  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    message: isProduction && statusCode === 500
      ? 'Server Error'
      : error.message || 'Server Error',
  });
};

module.exports = errorHandler;
