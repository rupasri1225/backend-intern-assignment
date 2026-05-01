'use strict';

const { body, validationResult } = require('express-validator');
const ErrorResponse = require('../utils/errorResponse');

exports.registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),

  body('email')
    .isEmail().withMessage('Please include a valid email')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

exports.loginValidation = [
  body('email')
    .isEmail().withMessage('Please include a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

/**
 * Runs after validation chains — collects errors and passes to error handler.
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array()[0].msg;
    return next(new ErrorResponse(message, 400));
  }
  next();
};
