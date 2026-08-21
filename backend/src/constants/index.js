const ROLES = {
  CUSTOMER: 'customer',
  OWNER: 'owner',
  PATRON: 'patron',
  PARTNER: 'partner',
};

const BOOKING_STATUSES = {
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  IN_PROGRESS: 'in-progress',
};

const WAITING_STATUSES = {
  WAITING: 'waiting',
  IN_CHAIR: 'in-chair',
  SERVED: 'served',
  CANCELLED: 'cancelled',
};

const WAIT_STATUS_TYPES = {
  LIVE: 'live',
  NO_WAIT: 'no-wait',
  FULL: 'full',
  MODERATE: 'moderate',
};

const SERVICE_CATEGORIES = ['haircut', 'beard', 'combo', 'shave', 'specialty'];

const TRIAL_BOOKINGS_MAX = 2;

module.exports = {
  ROLES,
  BOOKING_STATUSES,
  WAITING_STATUSES,
  WAIT_STATUS_TYPES,
  SERVICE_CATEGORIES,
  TRIAL_BOOKINGS_MAX,
};
