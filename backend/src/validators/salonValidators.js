const { body } = require('express-validator');

const createSalonValidation = [
  body('name').trim().notEmpty().withMessage('Salon name is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('phone').optional().trim(),
  body('neighborhood').optional().trim(),
  body('tagline').optional().trim(),
  body('vibeDescription').optional().trim(),
  body('openUntil').optional().trim(),
  body('services').optional().isArray().withMessage('Services must be an array'),
  body('barbers').optional().isArray().withMessage('Barbers must be an array'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

const updateSalonValidation = [
  body('name').optional().trim().notEmpty().withMessage('Salon name cannot be empty'),
  body('address').optional().trim(),
  body('city').optional().trim(),
  body('phone').optional().trim(),
];

const waitStatusValidation = [
  body('minutes')
    .notEmpty()
    .withMessage('Minutes is required')
    .isInt({ min: 0 })
    .withMessage('Minutes must be a non-negative integer'),
  body('type')
    .notEmpty()
    .withMessage('Type is required')
    .isIn(['live', 'no-wait', 'full', 'moderate'])
    .withMessage('Invalid wait status type'),
];

const serviceValidation = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be non-negative'),
  body('duration')
    .notEmpty()
    .withMessage('Duration is required')
    .isInt({ min: 5 })
    .withMessage('Duration must be at least 5 minutes'),
  body('category')
    .optional()
    .isIn(['haircut', 'beard', 'combo', 'shave', 'specialty'])
    .withMessage('Invalid category'),
  body('description').optional().trim(),
];

module.exports = {
  createSalonValidation,
  updateSalonValidation,
  waitStatusValidation,
  serviceValidation,
};
