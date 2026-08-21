const salonService = require('../services/salonService');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/salons
 */
async function listSalons(req, res, next) {
  try {
    const result = await salonService.listSalons(req.query);
    return ApiResponse.paginated(res, {
      docs: result.docs.map((s) => s.toJSON()),
      total: result.total,
      page: result.page,
      limit: result.limit,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/salons/:id
 */
async function getSalon(req, res, next) {
  try {
    const salon = await salonService.getSalonById(req.params.id);
    return ApiResponse.success(res, { salon: salon.toJSON() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/salons
 */
async function createSalon(req, res, next) {
  try {
    const salon = await salonService.createSalon(req.body, req.user.id);
    return ApiResponse.created(res, { salon: salon.toJSON() }, 'Salon registered successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/salons/:id
 */
async function updateSalon(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.id, req.user.id);
    const salon = await salonService.updateSalon(req.params.id, req.body);
    return ApiResponse.success(res, { salon: salon.toJSON() }, 'Salon updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/salons/:id/wait-status
 */
async function updateWaitStatus(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.id, req.user.id);
    const salon = await salonService.updateWaitStatus(req.params.id, req.body);
    return ApiResponse.success(res, { salon: salon.toJSON() }, 'Wait status updated');
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/salons/:id/services
 */
async function addService(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.id, req.user.id);
    const { service } = await salonService.addService(req.params.id, req.body);
    return ApiResponse.created(res, { service }, 'Service added');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/salons/:id/services/:serviceId
 */
async function updateService(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.id, req.user.id);
    const { service } = await salonService.updateService(
      req.params.id,
      req.params.serviceId,
      req.body
    );
    return ApiResponse.success(res, { service }, 'Service updated');
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/v1/salons/:id/services/:serviceId
 */
async function deleteService(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.id, req.user.id);
    await salonService.deleteService(req.params.id, req.params.serviceId);
    return ApiResponse.success(res, null, 'Service removed');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listSalons,
  getSalon,
  createSalon,
  updateSalon,
  updateWaitStatus,
  addService,
  updateService,
  deleteService,
};
