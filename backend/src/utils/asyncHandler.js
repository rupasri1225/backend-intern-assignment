'use strict';

/**
 * Wraps an async route handler and forwards any rejected promise to next().
 * Eliminates the need for try/catch in every controller.
 *
 * @param {Function} fn - Async Express route handler
 * @returns {Function} Express middleware
 *
 * @example
 * router.get('/', asyncHandler(async (req, res) => {
 *   const data = await SomeModel.find();
 *   res.json(data);
 * }));
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
