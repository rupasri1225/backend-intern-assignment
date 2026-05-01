'use strict';

const { body, validationResult } = require('express-validator');
const ErrorResponse = require('../utils/errorResponse');

exports.createTaskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'done'])
    .withMessage("Status must be 'pending', 'in-progress', or 'done'"),
];

exports.updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'done'])
    .withMessage("Status must be 'pending', 'in-progress', or 'done'"),
];

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array()[0].msg;
    return next(new ErrorResponse(message, 400));
  }
  next();
};
