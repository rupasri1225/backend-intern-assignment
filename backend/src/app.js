'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorHandler');
const ErrorResponse = require('./utils/errorResponse');

const app = express();

// Security headers
app.use(helmet());

// CORS — allow configured origins in production, wildcard in dev
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : [];

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? (allowedOrigins.length ? allowedOrigins : false)
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// HTTP request logging (dev only)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parser — 10kb limit prevents large-payload DoS
app.use(express.json({ limit: '10kb' }));

// NoSQL injection sanitization
app.use(mongoSanitize());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// API routes
app.use('/api/v1/auth',  authRoutes);
app.use('/api/v1/tasks', taskRoutes);

// 404 handler
app.use((req, res, next) => {
  next(new ErrorResponse(`Cannot ${req.method} ${req.originalUrl}`, 404));
});

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;
