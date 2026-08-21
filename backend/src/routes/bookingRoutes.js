const express = require('express');
const bookingController = require('../controllers/bookingController');
const {
  createBookingValidation,
  rescheduleValidation,
  updateStatusValidation,
} = require('../validators/bookingValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');

const router = express.Router();

// Customer endpoints
router.get('/', auth, bookingController.getUserBookings);
router.post('/', auth, createBookingValidation, validate, bookingController.createBooking);
router.put('/:id/cancel', auth, bookingController.cancelBooking);
router.put('/:id/reschedule', auth, rescheduleValidation, validate, bookingController.rescheduleBooking);

// Owner endpoints
router.get(
  '/salon/:salonId',
  auth,
  authorize('owner', 'partner'),
  bookingController.getSalonBookings
);
router.put(
  '/:id/status',
  auth,
  authorize('owner', 'partner'),
  updateStatusValidation,
  validate,
  bookingController.updateBookingStatus
);

module.exports = router;
