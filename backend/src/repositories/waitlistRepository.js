const WaitingCustomer = require('../models/WaitingCustomer');

const waitlistRepository = {
  async findBySalonId(salonId, statusFilter = ['waiting', 'in-chair']) {
    return WaitingCustomer.find({
      salonId,
      status: { $in: statusFilter },
    }).sort('checkInTimestamp');
  },

  async findActiveByUserId(userId) {
    return WaitingCustomer.findOne({
      userId,
      status: { $in: ['waiting', 'in-chair'] },
    });
  },

  async findById(id) {
    return WaitingCustomer.findById(id);
  },

  async create(data) {
    return WaitingCustomer.create(data);
  },

  async updateById(id, updates) {
    return WaitingCustomer.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  },

  async deleteById(id) {
    return WaitingCustomer.findByIdAndDelete(id);
  },

  async countWaiting(salonId) {
    return WaitingCustomer.countDocuments({ salonId, status: 'waiting' });
  },
};

module.exports = waitlistRepository;
