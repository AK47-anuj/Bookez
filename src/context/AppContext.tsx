import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Salon,
  Booking,
  WaitlistEntry,
  WaitingCustomer,
  UserProfile,
  FilterOptions,
  ActiveScreen,
  Service,
  BookingStatus,
} from '../types';
import { INITIAL_SALONS, INITIAL_BOOKINGS, INITIAL_WAITING_CUSTOMERS } from '../data/salonsData';

interface AppContextType {
  currentScreen: ActiveScreen;
  screenHistory: ActiveScreen[];
  navigateTo: (screen: ActiveScreen) => void;
  goBack: () => void;

  salons: Salon[];
  selectedSalon: Salon | null;
  getSalonById: (id: string) => Salon | undefined;
  updateSalonWaitStatus: (
    salonId: string,
    minutes: number,
    type: 'live' | 'no-wait' | 'full' | 'moderate'
  ) => void;
  addNewSalon: (newSalon: Omit<Salon, 'id' | 'distance' | 'distanceMiles' | 'rating' | 'reviewCount' | 'coordinates'>) => Salon;
  updateSalonDetails: (salonId: string, updates: Partial<Salon>) => void;
  addSalonService: (salonId: string, service: Omit<Service, 'id'>) => Service;
  updateSalonService: (salonId: string, service: Service) => void;
  deleteSalonService: (salonId: string, serviceId: string) => void;

  filters: FilterOptions;
  setFilterQuery: (query: string) => void;
  setFilterTag: (tag: string | null) => void;
  setFilterCity: (city: string) => void;
  toggleFilterOpenNow: () => void;
  toggleFilterTopRated: () => void;
  resetFilters: () => void;

  favorites: string[];
  toggleFavorite: (salonId: string) => void;
  isFavorite: (salonId: string) => boolean;

  bookings: Booking[];
  createBooking: (
    bookingData: Omit<Booking, 'id' | 'referenceCode' | 'createdAt' | 'status'>
  ) => Booking;
  cancelBooking: (bookingId: string) => void;
  rescheduleBooking: (bookingId: string, newDate: string, newTime: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;

  activeWaitlist: WaitlistEntry | null;
  joinWaitlist: (salon: Salon, service: Service, partySize?: number, barberPref?: string) => void;
  leaveWaitlist: () => void;

  waitingCustomers: WaitingCustomer[];
  getWaitingCustomersBySalon: (salonId: string) => WaitingCustomer[];
  addWaitingCustomer: (
    customer: Omit<WaitingCustomer, 'id' | 'checkInTimestamp' | 'position'>
  ) => WaitingCustomer;
  updateWaitingCustomerStatus: (customerId: string, status: WaitingCustomer['status']) => void;
  removeWaitingCustomer: (customerId: string) => void;

  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  unlockLifetimePass: () => void;
  signIn: (
    email: string,
    password?: string,
    role?: 'customer' | 'owner' | 'patron' | 'partner',
    salonId?: string
  ) => boolean;
  signUp: (userData: {
    name: string;
    email: string;
    phone: string;
    city: string;
    password?: string;
    role?: 'customer' | 'owner' | 'patron' | 'partner';
    ownedSalonId?: string;
  }) => boolean;
  signOut: () => void;
  quickDemoLogin: (type: 'customer' | 'owner' | 'patron' | 'partner') => void;

  // Modals & UI helpers
  isFilterModalOpen: boolean;
  setIsFilterModalOpen: (open: boolean) => void;
  isPartnerModalOpen: boolean;
  setIsPartnerModalOpen: (open: boolean) => void;
  activeDirectionsSalon: Salon | null;
  setActiveDirectionsSalon: (salon: Salon | null) => void;
  activeCalendarBooking: Booking | null;
  setActiveCalendarBooking: (booking: Booking | null) => void;
  activeManageBooking: Booking | null;
  setActiveManageBooking: (booking: Booking | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ActiveScreen>({ name: 'explore' });
  const [screenHistory, setScreenHistory] = useState<ActiveScreen[]>([]);

  // Salons state with localStorage persistence
  const [salons, setSalons] = useState<Salon[]>(() => {
    try {
      const saved = localStorage.getItem('barberz_salons_v3');
      return saved ? JSON.parse(saved) : INITIAL_SALONS;
    } catch {
      return INITIAL_SALONS;
    }
  });

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem('barberz_bookings_v3');
      return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  });

  // Waiting Customers queue (for Salon Owners & Live Queue Telemetry)
  const [waitingCustomers, setWaitingCustomers] = useState<WaitingCustomer[]>(() => {
    try {
      const saved = localStorage.getItem('barberz_waiting_customers_v1');
      return saved ? JSON.parse(saved) : INITIAL_WAITING_CUSTOMERS;
    } catch {
      return INITIAL_WAITING_CUSTOMERS;
    }
  });

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('barberz_favorites_v3');
      return saved ? JSON.parse(saved) : ['bombay-grooming-club', 'heritage-colaba-atelier'];
    } catch {
      return ['bombay-grooming-club', 'heritage-colaba-atelier'];
    }
  });

  // Active user's waitlist state
  const [activeWaitlist, setActiveWaitlist] = useState<WaitlistEntry | null>(() => {
    try {
      const saved = localStorage.getItem('barberz_waitlist_v3');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('barberz_profile_v3');
      return saved
        ? JSON.parse(saved)
        : {
            name: 'Aarav Sharma',
            email: 'aarav.sharma@mumbai.in',
            phone: '+91 98201 54321',
            city: 'Mumbai (Bandra West), India',
            trialBookingsUsed: 1,
            trialBookingsMax: 2,
            hasPurchasedPass: false,
            notificationsEnabled: true,
            smsReminders: true,
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            isLoggedIn: true,
            role: 'customer',
          };
    } catch {
      return {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@mumbai.in',
        phone: '+91 98201 54321',
        city: 'Mumbai (Bandra West), India',
        trialBookingsUsed: 1,
        trialBookingsMax: 2,
        hasPurchasedPass: false,
        notificationsEnabled: true,
        smsReminders: true,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        isLoggedIn: true,
        role: 'customer',
      };
    }
  });

  // Filters - default to Mumbai / India
  const [filters, setFilters] = useState<FilterOptions>({
    query: '',
    activeTag: null,
    onlyOpenNow: false,
    onlyTopRated: false,
    maxWaitMinutes: null,
    maxDistance: null,
    selectedCity: 'Mumbai, India',
  });

  // Modals & UI helpers
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [activeDirectionsSalon, setActiveDirectionsSalon] = useState<Salon | null>(null);
  const [activeCalendarBooking, setActiveCalendarBooking] = useState<Booking | null>(null);
  const [activeManageBooking, setActiveManageBooking] = useState<Booking | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persistence effects
  useEffect(() => {
    try {
      localStorage.setItem('barberz_salons_v3', JSON.stringify(salons));
    } catch (e) {
      console.error(e);
    }
  }, [salons]);

  useEffect(() => {
    try {
      localStorage.setItem('barberz_bookings_v3', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem('barberz_waiting_customers_v1', JSON.stringify(waitingCustomers));
    } catch (e) {
      console.error(e);
    }
  }, [waitingCustomers]);

  useEffect(() => {
    try {
      localStorage.setItem('barberz_favorites_v3', JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }
  }, [favorites]);

  useEffect(() => {
    try {
      if (activeWaitlist) {
        localStorage.setItem('barberz_waitlist_v3', JSON.stringify(activeWaitlist));
      } else {
        localStorage.removeItem('barberz_waitlist_v3');
      }
    } catch (e) {
      console.error(e);
    }
  }, [activeWaitlist]);

  useEffect(() => {
    try {
      localStorage.setItem('barberz_profile_v3', JSON.stringify(userProfile));
    } catch (e) {
      console.error(e);
    }
  }, [userProfile]);

  // Real-time simulated countdown for active user waitlist
  useEffect(() => {
    if (!activeWaitlist || activeWaitlist.status !== 'waiting') return;
    const interval = setInterval(() => {
      setActiveWaitlist((prev) => {
        if (!prev || prev.estimatedWaitMinutes <= 0) {
          return prev
            ? {
                ...prev,
                estimatedWaitMinutes: 0,
                status: 'ready',
              }
            : null;
        }
        return {
          ...prev,
          estimatedWaitMinutes: Math.max(0, prev.estimatedWaitMinutes - 1),
        };
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [activeWaitlist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3500);
  };

  const navigateTo = (screen: ActiveScreen) => {
    setScreenHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    if (screenHistory.length > 0) {
      const prev = screenHistory[screenHistory.length - 1];
      setScreenHistory((history) => history.slice(0, -1));
      setCurrentScreen(prev);
    } else {
      setCurrentScreen({ name: 'explore' });
    }
  };

  const getSalonById = (id: string): Salon | undefined => {
    return salons.find((s) => s.id === id);
  };

  const selectedSalon =
    currentScreen.name === 'salon-detail' || currentScreen.name === 'select-time'
      ? getSalonById(currentScreen.salonId) || salons[0]
      : null;

  const updateSalonWaitStatus = (
    salonId: string,
    minutes: number,
    type: 'live' | 'no-wait' | 'full' | 'moderate'
  ) => {
    let label = `${minutes} min wait`;
    if (type === 'no-wait' || minutes === 0) label = 'No wait';
    if (type === 'full') label = 'Waitlist full';
    if (type === 'live' && minutes > 0) label = `Live: ${minutes} min wait`;

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              waitStatus: {
                type,
                minutes,
                label,
                updatedAt: 'Just now',
                isFresh: true,
              },
            }
          : s
      )
    );
    showToast('Updated live salon wait status');
  };

  // Add a newly registered Salon by a Salon Owner
  const addNewSalon = (
    salonData: Omit<Salon, 'id' | 'distance' | 'distanceMiles' | 'rating' | 'reviewCount' | 'coordinates'>
  ): Salon => {
    const slug = salonData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const newId = `${slug}-${Date.now().toString().slice(-4)}`;

    const newSalon: Salon = {
      ...salonData,
      id: newId,
      distance: '0.8 km',
      distanceMiles: 0.5,
      rating: 5.0,
      reviewCount: 1,
      coordinates: { lat: 19.0596, lng: 72.8295 },
      heroImage:
        salonData.heroImage ||
        'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&auto=format&fit=crop&q=80',
      thumbnailImage:
        salonData.thumbnailImage ||
        'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
      mapImage:
        salonData.mapImage ||
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD4cd_vvBMpgrUBmwdEzsTBMce2q9MrZW1u3AI6tibkCyTIE-VO6G3r5o5BWxA3X32L9JCSxf6SOON2pfqJCAAQpCk6uhJrcB5AAOYftY9nKG_pwYLbIzjRh3UGmW_HAmMxzWponfl-cdpNJ-xdcQzVypG1ffts9GPhtcItYwJnJ7anX33ecL6nXW1JyFm-zTCDT7X7fFJV4kjkaCe64ceV-_nI_sjyiwvM7ziaZSsGJcnnm5bKFLre',
      waitStatus: salonData.waitStatus || {
        type: 'live',
        minutes: 10,
        label: '10 min wait',
        updatedAt: 'Just now',
        isFresh: true,
      },
    };

    setSalons((prev) => [newSalon, ...prev]);
    showToast(`"${newSalon.name}" registered successfully!`);
    return newSalon;
  };

  const updateSalonDetails = (salonId: string, updates: Partial<Salon>) => {
    setSalons((prev) =>
      prev.map((s) => (s.id === salonId ? { ...s, ...updates } : s))
    );
    showToast('Salon profile updated successfully');
  };

  const addSalonService = (salonId: string, serviceData: Omit<Service, 'id'>): Service => {
    const newService: Service = {
      ...serviceData,
      id: 'srv-' + Date.now(),
    };

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              services: [...s.services, newService],
            }
          : s
      )
    );
    showToast(`Service "${newService.name}" added to menu!`);
    return newService;
  };

  const updateSalonService = (salonId: string, updatedService: Service) => {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              services: s.services.map((svc) =>
                svc.id === updatedService.id ? updatedService : svc
              ),
            }
          : s
      )
    );
    showToast(`Service "${updatedService.name}" updated!`);
  };

  const deleteSalonService = (salonId: string, serviceId: string) => {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              services: s.services.filter((svc) => svc.id !== serviceId),
            }
          : s
      )
    );
    showToast('Service removed from salon menu');
  };

  const setFilterQuery = (query: string) => {
    setFilters((prev) => ({ ...prev, query }));
  };

  const setFilterTag = (tag: string | null) => {
    setFilters((prev) => ({
      ...prev,
      activeTag: prev.activeTag === tag ? null : tag,
    }));
  };

  const setFilterCity = (selectedCity: string) => {
    setFilters((prev) => ({ ...prev, selectedCity }));
    showToast(`Location set to ${selectedCity}`);
  };

  const toggleFilterOpenNow = () => {
    setFilters((prev) => ({ ...prev, onlyOpenNow: !prev.onlyOpenNow }));
  };

  const toggleFilterTopRated = () => {
    setFilters((prev) => ({ ...prev, onlyTopRated: !prev.onlyTopRated }));
  };

  const resetFilters = () => {
    setFilters({
      query: '',
      activeTag: null,
      onlyOpenNow: false,
      onlyTopRated: false,
      maxWaitMinutes: null,
      maxDistance: null,
      selectedCity: 'Mumbai, India',
    });
  };

  const toggleFavorite = (salonId: string) => {
    setFavorites((prev) =>
      prev.includes(salonId) ? prev.filter((id) => id !== salonId) : [...prev, salonId]
    );
  };

  const isFavorite = (salonId: string) => favorites.includes(salonId);

  const createBooking = (
    bookingData: Omit<Booking, 'id' | 'referenceCode' | 'createdAt' | 'status'>
  ): Booking => {
    const randomCode = 'BRB-' + Math.floor(1000 + Math.random() * 9000);
    const newBooking: Booking = {
      ...bookingData,
      id: 'bk-' + Date.now(),
      referenceCode: randomCode,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      reminderSet: true,
      customerName: bookingData.customerName || userProfile.name,
      customerPhone: bookingData.customerPhone || userProfile.phone,
      customerEmail: bookingData.customerEmail || userProfile.email,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Update user trial count if applicable
    setUserProfile((prev) => {
      const nextUsed = prev.trialBookingsUsed + 1;
      return {
        ...prev,
        trialBookingsUsed: nextUsed,
      };
    });

    return newBooking;
  };

  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    showToast('Appointment cancelled successfully');
  };

  const rescheduleBooking = (bookingId: string, newDate: string, newTime: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              dateString: newDate,
              timeSlot: newTime,
              status: 'confirmed',
            }
          : b
      )
    );
    showToast(`Appointment rescheduled to ${newDate} at ${newTime}`);
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    showToast(`Booking marked as ${status}`);
  };

  // Waitlist Management
  const getWaitingCustomersBySalon = (salonId: string): WaitingCustomer[] => {
    return waitingCustomers.filter(
      (c) => c.salonId === salonId && (c.status === 'waiting' || c.status === 'in-chair')
    );
  };

  const addWaitingCustomer = (
    customer: Omit<WaitingCustomer, 'id' | 'checkInTimestamp' | 'position'>
  ): WaitingCustomer => {
    const existing = waitingCustomers.filter(
      (c) => c.salonId === customer.salonId && c.status === 'waiting'
    );
    const newPos = existing.length + 1;

    const newCustomer: WaitingCustomer = {
      ...customer,
      id: 'wc-' + Date.now(),
      checkInTimestamp: Date.now(),
      position: newPos,
    };

    setWaitingCustomers((prev) => [...prev, newCustomer]);
    showToast(`Added ${customer.customerName} to salon waitlist queue!`);
    return newCustomer;
  };

  const updateWaitingCustomerStatus = (
    customerId: string,
    status: WaitingCustomer['status']
  ) => {
    setWaitingCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, status } : c))
    );

    // If current user is on this waitlist, update their active state
    if (activeWaitlist) {
      if (status === 'in-chair') {
        setActiveWaitlist((prev) => (prev ? { ...prev, status: 'ready', estimatedWaitMinutes: 0 } : null));
      } else if (status === 'served') {
        setActiveWaitlist((prev) => (prev ? { ...prev, status: 'served' } : null));
      } else if (status === 'cancelled') {
        setActiveWaitlist(null);
      }
    }

    const label =
      status === 'in-chair'
        ? 'Customer seated in chair'
        : status === 'served'
        ? 'Service marked as completed'
        : 'Waitlist updated';
    showToast(label);
  };

  const removeWaitingCustomer = (customerId: string) => {
    setWaitingCustomers((prev) => prev.filter((c) => c.id !== customerId));
    showToast('Customer removed from waitlist queue');
  };

  const joinWaitlist = (
    salon: Salon,
    service: Service,
    partySize = 1,
    barberPref?: string
  ) => {
    const initialWait = salon.waitStatus.minutes > 0 ? salon.waitStatus.minutes : 15;
    const entry: WaitlistEntry = {
      id: 'wt-' + Date.now(),
      salonId: salon.id,
      salonName: salon.name,
      salonAddress: salon.address,
      salonImage: salon.thumbnailImage,
      partySize,
      serviceName: service.name,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      initialWaitMinutes: initialWait,
      estimatedWaitMinutes: initialWait,
      positionInQueue: 2,
      totalInQueue: 4,
      status: 'waiting',
      barberPreference: barberPref || 'Any available barber',
    };

    setActiveWaitlist(entry);

    // Add to salon's live queue for the owner to see!
    addWaitingCustomer({
      salonId: salon.id,
      customerName: userProfile.name || 'Patron',
      customerPhone: userProfile.phone || '+91 98201 54321',
      customerEmail: userProfile.email,
      customerAvatar: userProfile.avatar,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      partySize,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedWaitMinutes: initialWait,
      status: 'waiting',
      barberPreference: barberPref || 'Any available barber',
      notes: 'Joined via online live queue.',
      isWalkIn: false,
    });

    showToast(`Joined virtual queue at ${salon.name}`);
    navigateTo({ name: 'waitlist' });
  };

  const leaveWaitlist = () => {
    setActiveWaitlist(null);
    showToast('Left the waitlist queue');
  };

  const updateUserProfile = (profileUpdate: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...profileUpdate }));
    showToast('Profile updated');
  };

  const unlockLifetimePass = () => {
    setUserProfile((prev) => ({
      ...prev,
      hasPurchasedPass: true,
    }));
    showToast('🎉 Lifetime Access Pass unlocked!');
  };

  const signIn = (
    email: string,
    _password?: string,
    role: 'customer' | 'owner' | 'patron' | 'partner' = 'customer',
    salonId?: string
  ): boolean => {
    if (!email || !email.includes('@')) {
      showToast('Please provide a valid email address');
      return false;
    }

    const isOwner = role === 'owner' || role === 'partner';
    const targetSalonId = salonId || (isOwner ? 'bombay-grooming-club' : undefined);

    if (isOwner) {
      const salon = getSalonById(targetSalonId || 'bombay-grooming-club') || salons[0];
      setUserProfile({
        name: salon.ownerName || 'Farhan S. (Salon Owner)',
        email: email,
        phone: salon.phone || '+91 98201 44590',
        city: `${salon.city}, India`,
        trialBookingsUsed: 0,
        trialBookingsMax: 2,
        hasPurchasedPass: true,
        notificationsEnabled: true,
        smsReminders: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        isLoggedIn: true,
        role: 'owner',
        ownedSalonId: salon.id,
      });
      showToast(`Welcome to ${salon.name} Owner Dashboard!`);
      navigateTo({ name: 'owner-dashboard', salonId: salon.id });
    } else {
      const derivedName = email
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
      setUserProfile((prev) => ({
        ...prev,
        name: prev.email === email ? prev.name : derivedName || 'Patron Member',
        email,
        isLoggedIn: true,
        role: 'customer',
        ownedSalonId: undefined,
      }));
      showToast(`Welcome back, ${userProfile.name.split(' ')[0] || 'Customer'}`);
      navigateTo({ name: 'explore' });
    }
    return true;
  };

  const signUp = (userData: {
    name: string;
    email: string;
    phone: string;
    city: string;
    password?: string;
    role?: 'customer' | 'owner' | 'patron' | 'partner';
    ownedSalonId?: string;
  }): boolean => {
    if (!userData.name || !userData.email) {
      showToast('Please enter your name and email');
      return false;
    }

    const isOwner = userData.role === 'owner' || userData.role === 'partner';
    const newProfile: UserProfile = {
      name: userData.name.trim(),
      email: userData.email.trim(),
      phone: userData.phone.trim() || '+91 98000 00000',
      city: userData.city.trim() || 'Mumbai, India',
      trialBookingsUsed: 0,
      trialBookingsMax: 2,
      hasPurchasedPass: isOwner,
      notificationsEnabled: true,
      smsReminders: true,
      avatar: isOwner
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isLoggedIn: true,
      role: isOwner ? 'owner' : 'customer',
      ownedSalonId: userData.ownedSalonId,
    };

    setUserProfile(newProfile);
    showToast(`Account registered successfully! Welcome, ${userData.name.split(' ')[0]}`);

    if (isOwner && userData.ownedSalonId) {
      navigateTo({ name: 'owner-dashboard', salonId: userData.ownedSalonId });
    } else if (isOwner) {
      navigateTo({ name: 'owner-dashboard' });
    } else {
      navigateTo({ name: 'explore' });
    }
    return true;
  };

  const signOut = () => {
    setUserProfile((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
    showToast('Signed out. Browsing as Guest.');
    navigateTo({ name: 'explore' });
  };

  const quickDemoLogin = (type: 'customer' | 'owner' | 'patron' | 'partner') => {
    if (type === 'customer' || type === 'patron') {
      setUserProfile({
        name: 'Aarav Sharma',
        email: 'aarav.sharma@mumbai.in',
        phone: '+91 98201 54321',
        city: 'Mumbai (Bandra West), India',
        trialBookingsUsed: 1,
        trialBookingsMax: 2,
        hasPurchasedPass: false,
        notificationsEnabled: true,
        smsReminders: true,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        isLoggedIn: true,
        role: 'customer',
        ownedSalonId: undefined,
      });
      showToast('Logged in as Aarav Sharma (Customer)');
      navigateTo({ name: 'explore' });
    } else {
      setUserProfile({
        name: 'Farhan S.',
        email: 'farhan@bombaygrooming.in',
        phone: '+91 98201 44590',
        city: 'Mumbai (Bandra West), India',
        trialBookingsUsed: 0,
        trialBookingsMax: 2,
        hasPurchasedPass: true,
        notificationsEnabled: true,
        smsReminders: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        isLoggedIn: true,
        role: 'owner',
        ownedSalonId: 'bombay-grooming-club',
      });
      showToast('Logged in as Farhan S. (Salon Owner - The Bombay Grooming Club)');
      navigateTo({ name: 'owner-dashboard', salonId: 'bombay-grooming-club' });
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        screenHistory,
        navigateTo,
        goBack,
        salons,
        selectedSalon,
        getSalonById,
        updateSalonWaitStatus,
        addNewSalon,
        updateSalonDetails,
        addSalonService,
        updateSalonService,
        deleteSalonService,
        filters,
        setFilterQuery,
        setFilterTag,
        setFilterCity,
        toggleFilterOpenNow,
        toggleFilterTopRated,
        resetFilters,
        favorites,
        toggleFavorite,
        isFavorite,
        bookings,
        createBooking,
        cancelBooking,
        rescheduleBooking,
        updateBookingStatus,
        activeWaitlist,
        joinWaitlist,
        leaveWaitlist,
        waitingCustomers,
        getWaitingCustomersBySalon,
        addWaitingCustomer,
        updateWaitingCustomerStatus,
        removeWaitingCustomer,
        userProfile,
        updateUserProfile,
        unlockLifetimePass,
        signIn,
        signUp,
        signOut,
        quickDemoLogin,
        isFilterModalOpen,
        setIsFilterModalOpen,
        isPartnerModalOpen,
        setIsPartnerModalOpen,
        activeDirectionsSalon,
        setActiveDirectionsSalon,
        activeCalendarBooking,
        setActiveCalendarBooking,
        activeManageBooking,
        setActiveManageBooking,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
