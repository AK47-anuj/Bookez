const mongoose = require('mongoose');
const { SERVICE_CATEGORIES, WAIT_STATUS_TYPES } = require('../constants');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    duration: { type: Number, required: true, min: 5 }, // minutes
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: SERVICE_CATEGORIES,
      default: 'haircut',
    },
  },
  { _id: true }
);

const barberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true },
    rating: { type: Number, default: 5.0, min: 0, max: 5 },
    avatar: { type: String, default: '' },
    experience: { type: String, default: '' },
  },
  { _id: true }
);

const waitStatusSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(WAIT_STATUS_TYPES),
      default: WAIT_STATUS_TYPES.LIVE,
    },
    minutes: { type: Number, default: 0, min: 0 },
    label: { type: String, default: 'No wait' },
    updatedAt: { type: String, default: 'Just now' },
    isFresh: { type: Boolean, default: true },
  },
  { _id: false }
);

const salonSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Salon name is required'],
      trim: true,
      maxlength: 150,
    },
    tagline: { type: String, default: '', trim: true },
    address: { type: String, required: true, trim: true },
    neighborhood: { type: String, default: '', trim: true },
    city: { type: String, required: true, trim: true, default: 'Mumbai' },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rating: { type: Number, default: 5.0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    openUntil: { type: String, default: 'Open until 9:00 PM' },
    isOpen: { type: Boolean, default: true },
    heroImage: { type: String, default: '' },
    thumbnailImage: { type: String, default: '' },
    mapImage: { type: String, default: '' },
    waitStatus: { type: waitStatusSchema, default: () => ({}) },
    tags: [{ type: String, trim: true }],
    vibeDescription: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    coordinates: {
      lat: { type: Number, default: 19.0596 },
      lng: { type: Number, default: 72.8295 },
    },
    services: [serviceSchema],
    barbers: [barberSchema],
    ownerEmail: { type: String, default: '', trim: true },
    ownerName: { type: String, default: '', trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        // Transform nested service/barber _id to id
        if (ret.services) {
          ret.services = ret.services.map((s) => {
            s.id = s._id;
            delete s._id;
            return s;
          });
        }
        if (ret.barbers) {
          ret.barbers = ret.barbers.map((b) => {
            b.id = b._id;
            delete b._id;
            return b;
          });
        }
        return ret;
      },
    },
  }
);

// Indexes for common queries
salonSchema.index({ city: 1, isOpen: 1 });
salonSchema.index({ name: 'text', neighborhood: 'text', tags: 'text' });

// Auto-generate slug from name before saving
salonSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

module.exports = mongoose.model('Salon', salonSchema);
