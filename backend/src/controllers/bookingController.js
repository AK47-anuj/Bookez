const bookingService = require('../services/bookingService');
const salonService = require('../services/salonService');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/bookings
 */
async function getUserBookings(req, res, next) {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    return ApiResponse.success(res, { bookings: bookings.map((b) => b.toJSON()) });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/bookings/salon/:salonId
 */
async function getSalonBookings(req, res, next) {
  try {
    await salonService.verifySalonOwnership(req.params.salonId, req.user.id);
    const bookings = await bookingService.getSalonBookings(req.params.salonId);
    return ApiResponse.success(res, { bookings: bookings.map((b) => b.toJSON()) });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/bookings
 */
async function createBooking(req, res, next) {
  try {
    const booking = await bookingService.createBooking(req.body, req.user);
    return ApiResponse.created(res, { booking: booking.toJSON() }, 'Booking confirmed');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/bookings/:id/cancel
 */
async function cancelBooking(req, res, next) {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user.id);
    return ApiResponse.success(res, { booking: booking.toJSON() }, 'Booking cancelled');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/bookings/:id/reschedule
 */
async function rescheduleBooking(req, res, next) {
  try {
    const booking = await bookingService.rescheduleBooking(req.params.id, req.user.id, req.body);
    return ApiResponse.success(res, { booking: booking.toJSON() }, 'Booking rescheduled');
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/v1/bookings/:id/status
 */
async function updateBookingStatus(req, res, next) {
  try {
    const booking = await bookingService.updateBookingStatus(
      req.params.id,
      req.body.status,
      req.user.id
    );
    return ApiResponse.success(res, { booking: booking.toJSON() }, 'Booking status updated');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUserBookings,
  getSalonBookings,
  createBooking,
  cancelBooking,
  rescheduleBooking,
  updateBookingStatus,
};
