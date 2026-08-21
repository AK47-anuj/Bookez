export type Service = {
  id: string;
  name: string;
  description: string;
  duration: number; // minutes
  price: number;
  category?: 'haircut' | 'beard' | 'combo' | 'shave' | 'specialty';
};

export type Barber = {
  id: string;
  name: string;
  title: string;
  rating: number;
  avatar: string;
  experience: string;
};

export type WaitStatus = {
  type: 'live' | 'no-wait' | 'full' | 'moderate';
  minutes: number;
  label: string;
  updatedAt: string; // e.g. "2 min ago"
  isFresh: boolean;
};

export type Salon = {
  id: string;
  name: string;
  tagline?: string;
  address: string;
  neighborhood: string;
  city: string;
  distance: string;
  distanceMiles: number;
  rating: number;
  reviewCount: number;
  openUntil: string;
  isOpen: boolean;
  heroImage: string;
  thumbnailImage: string;
  mapImage: string;
  waitStatus: WaitStatus;
  tags: string[];
  vibeDescription: string;
  services: Service[];
  barbers: Barber[];
  phone: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  ownerEmail?: string;
  ownerName?: string;
};

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled' | 'in-progress';

export type Booking = {
  id: string;
  referenceCode: string;
  salonId: string;
  salonName: string;
  salonAddress: string;
  salonImage: string;
  mapImage: string;
  service: Service;
  barberName: string;
  barberAvatar?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  dateString: string; // e.g. "Thu, Oct 26"
  dateKey: string; // "2026-10-14"
  timeSlot: string; // e.g. "02:00 PM"
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
  reminderSet?: boolean;
};

export type WaitingCustomer = {
  id: string;
  salonId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAvatar?: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  partySize: number;
  joinedAt: string; // e.g. "12:15 PM"
  checkInTimestamp: number;
  estimatedWaitMinutes: number;
  position: number;
  status: 'waiting' | 'in-chair' | 'served' | 'cancelled';
  barberPreference?: string;
  notes?: string;
  isWalkIn?: boolean;
};

export type WaitlistEntry = {
  id: string;
  salonId: string;
  salonName: string;
  salonAddress: string;
  salonImage: string;
  partySize: number;
  serviceName: string;
  joinedAt: string;
  initialWaitMinutes: number;
  estimatedWaitMinutes: number;
  positionInQueue: number;
  totalInQueue: number;
  status: 'waiting' | 'ready' | 'served' | 'cancelled';
  barberPreference?: string;
};

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
  city: string;
  trialBookingsUsed: number;
  trialBookingsMax: number;
  hasPurchasedPass: boolean;
  notificationsEnabled: boolean;
  smsReminders: boolean;
  avatar: string;
  isLoggedIn?: boolean;
  role?: 'customer' | 'owner' | 'patron' | 'partner';
  ownedSalonId?: string;
};

export type FilterOptions = {
  query: string;
  activeTag: string | null;
  onlyOpenNow: boolean;
  onlyTopRated: boolean;
  maxWaitMinutes: number | null;
  maxDistance: number | null;
  selectedCity: string;
};

export type ActiveScreen =
  | { name: 'explore' }
  | { name: 'salon-detail'; salonId: string }
  | { name: 'select-time'; salonId: string; serviceId: string; barberId?: string }
  | { name: 'booking-confirmed'; bookingId: string }
  | { name: 'bookings' }
  | { name: 'waitlist' }
  | { name: 'profile' }
  | {
      name: 'auth';
      initialRole?: 'customer' | 'owner';
      mode?: 'select-role' | 'signin' | 'signup' | 'register-salon' | 'forgot';
      returnTo?: ActiveScreen;
    }
  | {
      name: 'owner-dashboard';
      salonId?: string;
      activeTab?: 'waitlist' | 'bookings' | 'services' | 'settings';
    };

