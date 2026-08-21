const waitlistRepository = require('../repositories/waitlistRepository');
const salonService = require('./salonService');
const ApiError = require('../utils/ApiError');
const { WAITING_STATUSES } = require('../constants');

const waitlistService = {
  /**
   * Join a salon's waitlist (customer action).
   */
  async joinWaitlist(user, { salonId, serviceId, serviceName, servicePrice, partySize, barberPreference }) {
    // Check if user already has an active waitlist entry
    const existing = await waitlistRepository.findActiveByUserId(user._id);
    if (existing) {
      throw ApiError.conflict('You are already on a waitlist. Leave the current one first.');
    }

    // Verify salon exists
    const salon = await salonService.getSalonById(salonId);

    const waitingCount = await waitlistRepository.countWaiting(salonId);
    const position = waitingCount + 1;
    const estimatedWait = salon.waitStatus.minutes > 0 ? salon.waitStatus.minutes : 15;

    const entry = await waitlistRepository.create({
      salonId,
      userId: user._id,
      customerName: user.name,
      customerPhone: user.phone,
      customerEmail: user.email,
      customerAvatar: user.avatar,
      serviceId: serviceId || '',
      serviceName,
      servicePrice: servicePrice || 0,
      partySize: partySize || 1,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      checkInTimestamp: Date.now(),
      estimatedWaitMinutes: estimatedWait,
      position,
      status: WAITING_STATUSES.WAITING,
      barberPreference: barberPreference || 'Any available barber',
      notes: 'Joined via online live queue.',
      isWalkIn: false,
    });

    return {
      waitlistEntry: {
        id: entry._id,
        salonId: salon._id,
        salonName: salon.name,
        salonAddress: salon.address,
        salonImage: salon.thumbnailImage,
        partySize: entry.partySize,
        serviceName: entry.serviceName,
        joinedAt: entry.joinedAt,
        initialWaitMinutes: estimatedWait,
        estimatedWaitMinutes: estimatedWait,
        positionInQueue: position,
        totalInQueue: position,
        status: 'waiting',
        barberPreference: entry.barberPreference,
      },
      queueEntry: entry,
    };
  },

  /**
   * Leave the waitlist (customer action).
   */
  async leaveWaitlist(userId) {
    const entry = await waitlistRepository.findActiveByUserId(userId);
    if (!entry) {
      throw ApiError.notFound('You are not on any waitlist');
    }

    await waitlistRepository.updateById(entry._id, { status: WAITING_STATUSES.CANCELLED });
    return { message: 'Left the waitlist queue' };
  },

  /**
   * Get user's active waitlist entry.
   */
  async getActiveWaitlist(userId) {
    const entry = await waitlistRepository.findActiveByUserId(userId);
    if (!entry) return null;

    const salon = await salonService.getSalonById(entry.salonId);
    const waitingCount = await waitlistRepository.countWaiting(entry.salonId);

    return {
      id: entry._id,
      salonId: salon._id,
      salonName: salon.name,
      salonAddress: salon.address,
      salonImage: salon.thumbnailImage,
      partySize: entry.partySize,
      serviceName: entry.serviceName,
      joinedAt: entry.joinedAt,
      initialWaitMinutes: entry.estimatedWaitMinutes,
      estimatedWaitMinutes: entry.estimatedWaitMinutes,
      positionInQueue: entry.position,
      totalInQueue: waitingCount,
      status: entry.status,
      barberPreference: entry.barberPreference,
    };
  },

  /**
   * Get salon's waiting customers (owner view).
   */
  async getSalonWaitingCustomers(salonId) {
    return waitlistRepository.findBySalonId(salonId);
  },

  /**
   * Add a walk-in customer (owner action).
   */
  async addWalkIn(salonId, customerData) {
    const salon = await salonService.getSalonById(salonId);
    const waitingCount = await waitlistRepository.countWaiting(salonId);
    const position = waitingCount + 1;

    return waitlistRepository.create({
      salonId,
      userId: null,
      customerName: customerData.customerName,
      customerPhone: customerData.customerPhone || '',
      serviceId: customerData.serviceId || '',
      serviceName: customerData.serviceName,
      servicePrice: customerData.servicePrice || 0,
      partySize: customerData.partySize || 1,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      checkInTimestamp: Date.now(),
      estimatedWaitMinutes: salon.waitStatus.minutes || 15,
      position,
      status: WAITING_STATUSES.WAITING,
      barberPreference: customerData.barberPreference || 'Any available barber',
      notes: customerData.notes || 'Walk-in customer.',
      isWalkIn: true,
    });
  },

  /**
   * Update waiting customer status (owner action).
   */
  async updateCustomerStatus(customerId, status) {
    const customer = await waitlistRepository.findById(customerId);
    if (!customer) throw ApiError.notFound('Waiting customer not found');

    return waitlistRepository.updateById(customerId, { status });
  },

  async verifyCustomerSalonOwnership(customerId, ownerId) {
    const customer = await waitlistRepository.findById(customerId);
    if (!customer) throw ApiError.notFound('Waiting customer not found');
    await salonService.verifySalonOwnership(customer.salonId, ownerId);
    return customer;
  },

  /**
   * Remove a waiting customer (owner action).
   */
  async removeCustomer(customerId) {
    const customer = await waitlistRepository.findById(customerId);
    if (!customer) throw ApiError.notFound('Waiting customer not found');

    await waitlistRepository.deleteById(customerId);
    return { message: 'Customer removed from waitlist' };
  },
};

module.exports = waitlistService;
