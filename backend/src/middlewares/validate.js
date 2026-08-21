const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Middleware that runs after express-validator checks.
 * Collects validation errors and throws ApiError if any exist.
 */
const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    throw ApiError.validationError('Validation failed', formattedErrors);
  }
  next();
};

module.exports = validate;
