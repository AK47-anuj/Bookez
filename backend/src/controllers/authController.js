const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const env = require('../config/env');

const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction(),
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

function setSession(res, token) {
  res.cookie(env.COOKIE_NAME, token, cookieOptions);
}

/**
 * POST /api/v1/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone, city, role, avatar } = req.body;
    const result = await authService.register({ name, email, password, phone, city, role, avatar });
    return ApiResponse.created(res, result, 'Account created. Check your email to verify it before logging in.');
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    setSession(res, result.token);
    return ApiResponse.success(res, { user: result.user }, 'Login successful');
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/auth/me
 */
async function getMe(req, res, next) {
  try {
    const user = await authService.getUserById(req.user.id);
    return ApiResponse.success(res, { user: user.toJSON() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/logout
 * Client-side token discard — server just acknowledges.
 */
function logout(_req, res) {
  res.clearCookie(env.COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  return ApiResponse.success(res, null, 'Logged out successfully');
}

async function google(req, res, next) {
  try {
    const result = await authService.authenticateGoogle(req.body.credential);
    setSession(res, result.token);
    const { token: _token, ...data } = result;
    return ApiResponse.success(res, data, result.onboardingRequired ? 'Choose your account type' : 'Login successful');
  } catch (error) {
    next(error);
  }
}

async function completeGoogleOnboarding(req, res, next) {
  try {
    const result = await authService.completeGoogleOnboarding(req.user, req.body.role);
    setSession(res, result.token);
    return ApiResponse.success(res, { user: result.user }, 'Account setup completed');
  } catch (error) {
    next(error);
  }
}

async function verifyEmail(req, res, next) {
  try {
    await authService.verifyEmail(req.body.token);
    return ApiResponse.success(res, null, 'Email verified. You can now log in.');
  } catch (error) { next(error); }
}

async function forgotPassword(req, res, next) {
  try {
    await authService.requestPasswordReset(req.body.email);
    return ApiResponse.success(res, null, 'If an account exists, a reset link has been sent.');
  } catch (error) { next(error); }
}

async function resetPassword(req, res, next) {
  try {
    await authService.resetPassword(req.body.token, req.body.password);
    return ApiResponse.success(res, null, 'Password updated. You can now log in.');
  } catch (error) { next(error); }
}

module.exports = { register, login, getMe, logout, google, completeGoogleOnboarding, verifyEmail, forgotPassword, resetPassword };
