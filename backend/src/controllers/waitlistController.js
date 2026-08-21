const waitlistService = require('../services/waitlistService');
const salonService = require('../services/salonService');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/v1/waitlist/join
 */
async function joinWaitlist(req, res, next) {
  try {
    const result = await waitlistService.joinWaitlist(req.user, req.body);
    return ApiResponse.created(res, result, 'Joined waitlist');
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/waitlist/leave
 */
async function leaveWaitlist(req, res, next) {
  try {
    const result = await waitlistService.leaveWaitlist(req.user.id);
    return ApiResponse.success(res, result, 'Left the waitlist');
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/waitlist/active
 */
async function getActiveWaitlist(req, res, next) {
  try {
    const entry = await waitlistService.getActiveWaitlist(req.user.id);
    return ApiResponse.success(res, { waitlist: entry });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/waitlist/salon/:salonId
 */
async function getSalonWaitingCustomers(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.salonId, req.user.id);
    const customers = await waitlistService.getSalonWaitingCustomers(req.params.salonId);
    return ApiResponse.success(res, { customers: customers.map((c) => c.toJSON()) });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/waitlist/salon/:salonId/walk-in
 */
async function addWalkIn(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.salonId, req.user.id);
    const customer = await waitlistService.addWalkIn(req.params.salonId, req.body);
    return ApiResponse.created(res, { customer: customer.toJSON() }, 'Walk-in added');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/waitlist/:customerId/status
 */
async function updateCustomerStatus(req, res, next) {
  try {
    await waitlistService.verifyCustomerSalonOwnership(req.params.customerId, req.user.id);
    const customer = await waitlistService.updateCustomerStatus(
      req.params.customerId,
      req.body.status
    );
    return ApiResponse.success(res, { customer: customer.toJSON() }, 'Status updated');
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/waitlist/:customerId
 */
async function removeCustomer(req, res, next) {
  try {
    await waitlistService.verifyCustomerSalonOwnership(req.params.customerId, req.user.id);
    const result = await waitlistService.removeCustomer(req.params.customerId);
    return ApiResponse.success(res, result, 'Customer removed');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  joinWaitlist,
  leaveWaitlist,
  getActiveWaitlist,
  getSalonWaitingCustomers,
  addWalkIn,
  updateCustomerStatus,
  removeCustomer,
};
