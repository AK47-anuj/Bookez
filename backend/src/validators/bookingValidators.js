const { body } = require('express-validator');

const createBookingValidation = [
  body('salonId').notEmpty().withMessage('Salon ID is required'),
  body('serviceId').notEmpty().withMessage('Service ID is required'),
  body('barberName').optional().trim(),
  body('dateString').notEmpty().withMessage('Date string is required'),
  body('dateKey').notEmpty().withMessage('Date key is required'),
  body('timeSlot').notEmpty().withMessage('Time slot is required'),
  body('totalPrice').isFloat({ min: 0 }).withMessage('Total price must be non-negative'),
];

const rescheduleValidation = [
  body('dateString').notEmpty().withMessage('New date is required'),
  body('dateKey').notEmpty().withMessage('Date key is required'),
  body('timeSlot').notEmpty().withMessage('New time slot is required'),
];

const updateStatusValidation = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['confirmed', 'completed', 'cancelled', 'in-progress'])
    .withMessage('Invalid status'),
];

module.exports = { createBookingValidation, rescheduleValidation, updateStatusValidation };
