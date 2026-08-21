const Salon = require('../models/Salon');

/**
 * Salon repository — data access layer.
 */
const salonRepository = {
  async findAll(filter = {}, options = {}) {
    const { page = 1, limit = 20, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = Salon.find(filter).sort(sort).skip(skip).limit(limit);
    const [docs, total] = await Promise.all([query.exec(), Salon.countDocuments(filter)]);

    return { docs, total, page, limit };
  },

  async findById(id) {
    return Salon.findById(id);
  },

  async findBySlug(slug) {
    return Salon.findOne({ slug });
  },

  async findByOwnerId(ownerId) {
    return Salon.findOne({ ownerId });
  },

  async create(data) {
    return Salon.create(data);
  },

  async updateById(id, updates) {
    return Salon.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  },

  async search(query, filter = {}, options = {}) {
    const { page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const searchFilter = {
      ...filter,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { neighborhood: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } },
        { city: { $regex: query, $options: 'i' } },
      ],
    };

    const [docs, total] = await Promise.all([
      Salon.find(searchFilter).sort('-rating').skip(skip).limit(limit).exec(),
      Salon.countDocuments(searchFilter),
    ]);

    return { docs, total, page, limit };
  },
};

module.exports = salonRepository;
