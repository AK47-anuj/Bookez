const express = require('express');
const salonController = require('../controllers/salonController');
const {
  createSalonValidation,
  updateSalonValidation,
  waitStatusValidation,
  serviceValidation,
} = require('../validators/salonValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');

const router = express.Router();

// Public
router.get('/', salonController.listSalons);
router.get('/:id', salonController.getSalon);

// Owner only
router.post(
  '/',
  auth,
  authorize('owner', 'partner'),
  createSalonValidation,
  validate,
  salonController.createSalon
);

router.put(
  '/:id',
  auth,
  authorize('owner', 'partner'),
  updateSalonValidation,
  validate,
  salonController.updateSalon
);

router.put(
  '/:id/wait-status',
  auth,
  authorize('owner', 'partner'),
  waitStatusValidation,
  validate,
  salonController.updateWaitStatus
);

// Service management (owner only)
router.post(
  '/:id/services',
  auth,
  authorize('owner', 'partner'),
  serviceValidation,
  validate,
  salonController.addService
);

router.put(
  '/:id/services/:serviceId',
  auth,
  authorize('owner', 'partner'),
  serviceValidation,
  validate,
  salonController.updateService
);

router.delete(
  '/:id/services/:serviceId',
  auth,
  authorize('owner', 'partner'),
  salonController.deleteService
);

module.exports = router;
