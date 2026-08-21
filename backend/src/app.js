const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const logger = require('./config/logger');
const ApiError = require('./utils/ApiError');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const salonRoutes = require('./routes/salonRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const waitlistRoutes = require('./routes/waitlistRoutes');

const app = express();
const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(morgan(env.isDevelopment() ? 'dev' : 'combined', {
  stream: { write: (message) => logger.info(message.trim()) },
}));
app.use('/api', rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => next(ApiError.tooManyRequests('Too many requests. Please try again later.')),
}));

app.get('/health', (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/salons', salonRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/waitlist', waitlistRoutes);
app.use((_req, _res, next) => next(ApiError.notFound('Route not found')));
app.use(errorHandler);

module.exports = app;
