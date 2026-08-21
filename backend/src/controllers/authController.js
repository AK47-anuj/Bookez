const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/v1/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone, city, role, avatar } = req.body;
    const result = await authService.register({ name, email, password, phone, city, role, avatar });
    return ApiResponse.created(res, result, 'Account registered successfully');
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
    return ApiResponse.success(res, result, 'Login successful');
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
  return ApiResponse.success(res, null, 'Logged out successfully');
}

module.exports = { register, login, getMe, logout };
