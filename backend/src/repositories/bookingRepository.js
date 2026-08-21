const Booking = require('../models/Booking');

const bookingRepository = {
  async findByUserId(userId, filter = {}) {
    return Booking.find({ userId, ...filter }).sort('-createdAt');
  },

  async findBySalonId(salonId, filter = {}) {
    return Booking.find({ salonId, ...filter }).sort('-createdAt');
  },

  async findById(id) {
    return Booking.findById(id);
  },

  async create(data) {
    return Booking.create(data);
  },

  async findActiveSlot(salonId, dateKey, timeSlot, barberName) {
    return Booking.findOne({
      salonId,
      dateKey,
      timeSlot,
      barberName: barberName || '',
      status: { $in: ['confirmed', 'in-progress'] },
    });
  },

  async updateById(id, updates) {
    return Booking.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  },
};

module.exports = bookingRepository;
