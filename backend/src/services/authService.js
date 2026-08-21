const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { ROLES } = require('../constants');

/**
 * Generate JWT token for a user.
 */
function generateToken(userId) {
  return jwt.sign({ id: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/**
 * Register a new user.
 */
async function register({ name, email, password, phone, city, role, avatar }) {
  // Check if user already exists
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const validRole = Object.values(ROLES).includes(role) ? role : ROLES.CUSTOMER;
  const isOwner = validRole === ROLES.OWNER || validRole === ROLES.PARTNER;

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: password,
    phone: phone || '',
    city: city || 'Mumbai, India',
    role: validRole,
    avatar:
      avatar ||
      (isOwner
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'),
    hasPurchasedPass: isOwner,
  });

  const token = generateToken(user._id);

  return { user: user.toJSON(), token };
}

/**
 * Login an existing user.
 */
async function login({ email, password }) {
  // Find user with password field included
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = generateToken(user._id);

  return { user: user.toJSON(), token };
}

/**
 * Get user by ID (for auth middleware).
 */
async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return user;
}

module.exports = {
  register,
  login,
  getUserById,
  generateToken,
};
