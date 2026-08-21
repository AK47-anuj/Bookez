const { body } = require('express-validator');

const joinWaitlistValidation = [
  body('salonId').notEmpty().withMessage('Salon ID is required'),
  body('serviceName').notEmpty().withMessage('Service name is required'),
  body('partySize').optional().isInt({ min: 1 }).withMessage('Party size must be at least 1'),
  body('barberPreference').optional().trim(),
];

const addWalkInValidation = [
  body('customerName').trim().notEmpty().withMessage('Customer name is required'),
  body('serviceName').notEmpty().withMessage('Service name is required'),
  body('customerPhone').optional().trim(),
  body('partySize').optional().isInt({ min: 1 }).withMessage('Party size must be at least 1'),
];

const updateStatusValidation = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['waiting', 'in-chair', 'served', 'cancelled'])
    .withMessage('Invalid status'),
];

module.exports = { joinWaitlistValidation, addWalkInValidation, updateStatusValidation };
