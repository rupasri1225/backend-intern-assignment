'use strict';

const jwt = require('jsonwebtoken');
const ErrorResponse = require('../utils/errorResponse');

/**
 * Verifies the Bearer JWT in the Authorization header.
 * Attaches req.user = { id, role } on success.
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
};

/**
 * Restricts access to users with specific roles.
 * Must be used after `protect`.
 *
 * @param {...string} roles - Allowed roles (e.g. 'admin', 'user')
 *
 * @example
 * router.get('/admin', protect, authorize('admin'), handler);
 */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(
      new ErrorResponse(
        `User role '${req.user.role}' is not authorized to access this route`,
        403
      )
    );
  }
  next();
};

module.exports = { protect, authorize };
