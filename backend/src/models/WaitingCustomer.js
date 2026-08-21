const mongoose = require('mongoose');
const { WAITING_STATUSES } = require('../constants');

const waitingCustomerSchema = new mongoose.Schema(
  {
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null for walk-in customers
    },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, default: '', trim: true },
    customerEmail: { type: String, default: '', trim: true },
    customerAvatar: { type: String, default: '' },
    serviceId: { type: String, default: '' },
    serviceName: { type: String, required: true },
    servicePrice: { type: Number, default: 0, min: 0 },
    partySize: { type: Number, default: 1, min: 1 },
    joinedAt: { type: String, required: true }, // "12:15 PM"
    checkInTimestamp: { type: Number, default: () => Date.now() },
    estimatedWaitMinutes: { type: Number, default: 15, min: 0 },
    position: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: Object.values(WAITING_STATUSES),
      default: WAITING_STATUSES.WAITING,
    },
    barberPreference: { type: String, default: 'Any available barber' },
    notes: { type: String, default: '' },
    isWalkIn: { type: Boolean, default: false },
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

// Indexes for queue lookups
waitingCustomerSchema.index({ salonId: 1, status: 1 });
waitingCustomerSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('WaitingCustomer', waitingCustomerSchema);
