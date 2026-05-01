'use strict';

const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const { register, login } = require('../controllers/authController');
const { registerValidation, loginValidation, validate } = require('../validations/authValidation');

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});

router.post('/register', authLimiter, registerValidation, validate, register);
router.post('/login',    authLimiter, loginValidation,    validate, login);

module.exports = router;
