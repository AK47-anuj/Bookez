const salonRepository = require('../repositories/salonRepository');
const ApiError = require('../utils/ApiError');

const salonService = {
  /**
   * List salons with optional filtering.
   */
  async listSalons(queryParams = {}) {
    const {
      page = 1,
      limit = 20,
      query,
      city,
      onlyOpenNow,
      onlyTopRated,
      maxWaitMinutes,
      tag,
    } = queryParams;

    const filter = {};
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (onlyOpenNow === 'true') filter.isOpen = true;
    if (onlyTopRated === 'true') filter.rating = { $gte: 4.5 };
    if (maxWaitMinutes) filter['waitStatus.minutes'] = { $lte: parseInt(maxWaitMinutes, 10) };
    if (tag) filter.tags = { $regex: tag, $options: 'i' };

    if (query) {
      return salonRepository.search(query, filter, { page: parseInt(page, 10), limit: parseInt(limit, 10) });
    }

    return salonRepository.findAll(filter, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: '-rating',
    });
  },

  /**
   * Get single salon by ID.
   */
  async getSalonById(salonId) {
    const salon = await salonRepository.findById(salonId);
    if (!salon) throw ApiError.notFound('Salon not found');
    return salon;
  },

  /**
   * Register a new salon (by owner).
   */
  async createSalon(data, ownerId) {
    const salonData = {
      ...data,
      ownerId,
      rating: 5.0,
      reviewCount: 1,
      coordinates: data.coordinates || { lat: 19.0596, lng: 72.8295 },
      heroImage:
        data.heroImage ||
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&auto=format&fit=crop&q=80',
      thumbnailImage:
        data.thumbnailImage ||
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
      mapImage: data.mapImage || '',
      waitStatus: data.waitStatus || {
        type: 'live',
        minutes: 10,
        label: '10 min wait',
        updatedAt: 'Just now',
        isFresh: true,
      },
    };

    const salon = await salonRepository.create(salonData);

    // Link salon to owner user
    const User = require('../models/User');
    await User.findByIdAndUpdate(ownerId, { ownedSalonId: salon._id });

    return salon;
  },

  /**
   * Update salon details (owner only — ownership checked in controller).
   */
  async updateSalon(salonId, updates) {
    const salon = await salonRepository.updateById(salonId, updates);
    if (!salon) throw ApiError.notFound('Salon not found');
    return salon;
  },

  /**
   * Verify that a user owns a salon. Throws if not.
   */
  async verifySalonOwnership(salonId, userId) {
    const salon = await salonRepository.findById(salonId);
    if (!salon) throw ApiError.notFound('Salon not found');
    if (!salon.ownerId || salon.ownerId.toString() !== userId.toString()) {
      throw ApiError.forbidden('You do not own this salon');
    }
    return salon;
  },

  /**
   * Update live wait status.
   */
  async updateWaitStatus(salonId, { minutes, type }) {
    let label = `${minutes} min wait`;
    if (type === 'no-wait' || minutes === 0) label = 'No wait';
    if (type === 'full') label = 'Waitlist full';
    if (type === 'live' && minutes > 0) label = `Live: ${minutes} min wait`;

    const salon = await salonRepository.updateById(salonId, {
      waitStatus: {
        type,
        minutes,
        label,
        updatedAt: 'Just now',
        isFresh: true,
      },
    });
    if (!salon) throw ApiError.notFound('Salon not found');
    return salon;
  },

  /**
   * Add a service to a salon.
   */
  async addService(salonId, serviceData) {
    const salon = await salonRepository.findById(salonId);
    if (!salon) throw ApiError.notFound('Salon not found');

    salon.services.push(serviceData);
    await salon.save();

    const newService = salon.services[salon.services.length - 1];
    return { salon, service: newService };
  },

  /**
   * Update a service in a salon.
   */
  async updateService(salonId, serviceId, serviceData) {
    const salon = await salonRepository.findById(salonId);
    if (!salon) throw ApiError.notFound('Salon not found');

    const serviceIndex = salon.services.findIndex((s) => s._id.toString() === serviceId);
    if (serviceIndex === -1) throw ApiError.notFound('Service not found');

    Object.assign(salon.services[serviceIndex], serviceData);
    await salon.save();

    return { salon, service: salon.services[serviceIndex] };
  },

  /**
   * Delete a service from a salon.
   */
  async deleteService(salonId, serviceId) {
    const salon = await salonRepository.findById(salonId);
    if (!salon) throw ApiError.notFound('Salon not found');

    const serviceIndex = salon.services.findIndex((s) => s._id.toString() === serviceId);
    if (serviceIndex === -1) throw ApiError.notFound('Service not found');

    salon.services.splice(serviceIndex, 1);
    await salon.save();

    return salon;
  },
};

module.exports = salonService;
