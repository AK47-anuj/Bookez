const bookingRepository = require('../repositories/bookingRepository');
const salonService = require('./salonService');
const ApiError = require('../utils/ApiError');
const { generateReferenceCode } = require('../utils/referenceCode');
const { BOOKING_STATUSES } = require('../constants');
const User = require('../models/User');

const bookingService = {
  /**
   * Get all bookings for a user.
   */
  async getUserBookings(userId) {
    return bookingRepository.findByUserId(userId);
  },

  /**
   * Get all bookings for a salon (owner view).
   */
  async getSalonBookings(salonId) {
    return bookingRepository.findBySalonId(salonId);
  },

  /**
   * Create a new booking.
   */
  async createBooking(bookingData, user) {
    // Verify salon exists
    const salon = await salonService.getSalonById(bookingData.salonId);

    if (!user.hasPurchasedPass && user.trialBookingsUsed >= user.trialBookingsMax) {
      throw ApiError.forbidden('Your trial booking limit has been reached');
    }

    const service = salon.services.id(bookingData.serviceId);
    if (!service) throw ApiError.badRequest('Selected service is not offered by this salon');
    if (bookingData.totalPrice !== service.price) {
      throw ApiError.badRequest('Booking price does not match the selected service');
    }

    const duplicate = await bookingRepository.findActiveSlot(bookingData.salonId, bookingData.dateKey, bookingData.timeSlot, bookingData.barberName);
    if (duplicate) throw ApiError.conflict('This appointment slot is no longer available');

    const referenceCode = generateReferenceCode();

    const booking = await bookingRepository.create({
      ...bookingData,
      service: service.toObject(),
      referenceCode,
      userId: user._id,
      salonName: salon.name,
      salonAddress: salon.address,
      salonImage: salon.heroImage,
      mapImage: salon.mapImage,
      customerName: bookingData.customerName || user.name,
      customerPhone: bookingData.customerPhone || user.phone,
      customerEmail: bookingData.customerEmail || user.email,
      status: BOOKING_STATUSES.CONFIRMED,
      reminderSet: true,
    });

    // Increment trial bookings used
    await User.findByIdAndUpdate(user._id, {
      $inc: { trialBookingsUsed: 1 },
    });

    return booking;
  },

  /**
   * Cancel a booking (by the booking user).
   */
  async cancelBooking(bookingId, userId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw ApiError.notFound('Booking not found');
    if (booking.userId.toString() !== userId.toString()) {
      throw ApiError.forbidden('You can only cancel your own bookings');
    }
    if (booking.status === BOOKING_STATUSES.CANCELLED) {
      throw ApiError.badRequest('Booking is already cancelled');
    }

    return bookingRepository.updateById(bookingId, { status: BOOKING_STATUSES.CANCELLED });
  },

  /**
   * Reschedule a booking.
   */
  async rescheduleBooking(bookingId, userId, { dateString, dateKey, timeSlot }) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw ApiError.notFound('Booking not found');
    if (booking.userId.toString() !== userId.toString()) {
      throw ApiError.forbidden('You can only reschedule your own bookings');
    }

    return bookingRepository.updateById(bookingId, {
      dateString,
      dateKey,
      timeSlot,
      status: BOOKING_STATUSES.CONFIRMED,
    });
  },

  /**
   * Update booking status (owner action).
   */
  async updateBookingStatus(bookingId, status, salonOwnerId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw ApiError.notFound('Booking not found');

    // Verify owner owns this salon
    await salonService.verifySalonOwnership(booking.salonId, salonOwnerId);

    return bookingRepository.updateById(bookingId, { status });
  },
};

module.exports = bookingService;
