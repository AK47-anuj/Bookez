const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * JWT authentication middleware.
 * Extracts token from Authorization header, verifies, and attaches user to req.
 */
const authenticate = (options = {}) => async (req, _res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    token = token || req.cookies?.[env.COOKIE_NAME];

    if (!token) {
      throw ApiError.unauthorized('Authentication required. Please provide a valid token.');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (decoded.onboarding && !options.allowOnboarding) {
      throw ApiError.forbidden('Please complete account setup first');
    }

    const user = options.allowOnboarding
      ? await User.findById(decoded.id).select('+googleId')
      : await User.findById(decoded.id);
    if (!user) {
      throw ApiError.unauthorized('User no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.isOperational) {
      return next(error);
    }
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

const auth = authenticate();
auth.allowOnboarding = authenticate({ allowOnboarding: true });

module.exports = auth;
