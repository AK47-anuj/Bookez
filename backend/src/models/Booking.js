const mongoose = require('mongoose');
const { BOOKING_STATUSES, SERVICE_CATEGORIES } = require('../constants');

const bookingServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    duration: { type: Number, required: true },
    price: { type: Number, required: true },
    category: { type: String, enum: SERVICE_CATEGORIES, default: 'haircut' },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
    },
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    salonName: { type: String, required: true },
    salonAddress: { type: String, default: '' },
    salonImage: { type: String, default: '' },
    mapImage: { type: String, default: '' },
    service: { type: bookingServiceSchema, required: true },
    barberName: { type: String, default: '' },
    barberAvatar: { type: String, default: '' },
    customerName: { type: String, required: true },
    customerPhone: { type: String, default: '' },
    customerEmail: { type: String, default: '' },
    dateString: { type: String, required: true }, // "Thu, Oct 26"
    dateKey: { type: String, required: true }, // "2026-10-14"
    timeSlot: { type: String, required: true }, // "02:00 PM"
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUSES),
      default: BOOKING_STATUSES.CONFIRMED,
    },
    notes: { type: String, default: '' },
    reminderSet: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
bookingSchema.index({ userId: 1, status: 1 });
bookingSchema.index({ salonId: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
