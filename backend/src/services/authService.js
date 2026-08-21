const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { ROLES } = require('../constants');
const emailService = require('./emailService');

/**
 * Generate JWT token for a user.
 */
const googleClient = new OAuth2Client();

function generateToken(userId, options = {}) {
  return jwt.sign({ id: userId, onboarding: Boolean(options.onboarding) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

async function authenticateGoogle(credential) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw ApiError.internal('Google Sign-In is not configured');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch (_error) {
    throw ApiError.unauthorized('Google authentication could not be verified');
  }

  if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
    throw ApiError.unauthorized('A verified Google email address is required');
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ googleId: payload.sub }).select('+googleId');
  if (!user) {
    user = await User.findOne({ email }).select('+googleId');
    if (user && user.googleId && user.googleId !== payload.sub) {
      throw ApiError.conflict('This email is already linked to another Google account');
    }
    if (user) {
      user.googleId = payload.sub;
      user.authProvider = 'google';
      user.emailVerified = true;
      user.avatar = payload.picture || user.avatar;
      user.name = payload.name || user.name;
    } else {
      user = new User({
        googleId: payload.sub,
        name: payload.name || email.split('@')[0],
        email,
        avatar: payload.picture || '',
        emailVerified: true,
        authProvider: 'google',
      });
    }
  }

  user.lastLogin = new Date();
  await user.save();
  const onboardingRequired = !user.role;
  return { user: user.toJSON(), onboardingRequired, token: generateToken(user._id, { onboarding: onboardingRequired }) };
}

async function completeGoogleOnboarding(user, role) {
  if (!user.googleId) throw ApiError.forbidden('Google authentication is required');
  if (user.role) throw ApiError.conflict('Account type has already been selected');
  if (![ROLES.CUSTOMER, ROLES.OWNER].includes(role)) throw ApiError.validationError('Invalid account type');

  user.role = role;
  await user.save();
  return { user: user.toJSON(), token: generateToken(user._id) };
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

  const validRole = role === ROLES.OWNER ? ROLES.OWNER : ROLES.CUSTOMER;
  const isOwner = validRole === ROLES.OWNER;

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
  });

  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.emailVerificationTokenHash = crypto.createHash('sha256').update(verificationToken).digest('hex');
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  await emailService.sendVerificationEmail(user.email, verificationToken);
  return { user: user.toJSON() };
}

/**
 * Login an existing user.
 */
async function login({ email, password }) {
  // Find user with password field included
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('No account found with this email. Please register first.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Incorrect password. Please try again.');
  }
  if (!user.emailVerified) throw ApiError.forbidden('Please verify your email before logging in');

  const token = generateToken(user._id);
  user.lastLogin = new Date();
  await user.save();

  return { user: user.toJSON(), token };
}

async function verifyEmail(token) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({ emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: { $gt: new Date() } }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');
  if (!user) throw ApiError.badRequest('This verification link is invalid or has expired');
  user.emailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();
}

async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase(), authProvider: 'password' });
  if (!user) return;
  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
  user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();
  await emailService.sendPasswordResetEmail(user.email, token);
}

async function resetPassword(token, password) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() } }).select('+passwordResetTokenHash +passwordResetExpiresAt');
  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired');
  user.passwordHash = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();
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
  authenticateGoogle,
  completeGoogleOnboarding,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
};
