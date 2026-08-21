const express = require('express');
const waitlistController = require('../controllers/waitlistController');
const {
  joinWaitlistValidation,
  addWalkInValidation,
  updateStatusValidation,
} = require('../validators/waitlistValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');

const router = express.Router();

// Customer endpoints
router.post('/join', auth, joinWaitlistValidation, validate, waitlistController.joinWaitlist);
router.delete('/leave', auth, waitlistController.leaveWaitlist);
router.get('/active', auth, waitlistController.getActiveWaitlist);

// Owner endpoints
router.get(
  '/salon/:salonId',
  auth,
  authorize('owner', 'partner'),
  waitlistController.getSalonWaitingCustomers
);
router.post(
  '/salon/:salonId/walk-in',
  auth,
  authorize('owner', 'partner'),
  addWalkInValidation,
  validate,
  waitlistController.addWalkIn
);
router.put(
  '/:customerId/status',
  auth,
  authorize('owner', 'partner'),
  updateStatusValidation,
  validate,
  waitlistController.updateCustomerStatus
);
router.delete(
  '/:customerId',
  auth,
  authorize('owner', 'partner'),
  waitlistController.removeCustomer
);

module.exports = router;
