import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Service, WaitingCustomer, Booking } from '../types';

interface OwnerDashboardViewProps {
  initialSalonId?: string;
  initialTab?: 'waitlist' | 'bookings' | 'services' | 'settings';
}

export const OwnerDashboardView: React.FC<OwnerDashboardViewProps> = ({
  initialSalonId,
  initialTab = 'waitlist',
}) => {
  const {
    salons,
    getSalonById,
    updateSalonWaitStatus,
    updateSalonDetails,
    addSalonService,
    updateSalonService,
    deleteSalonService,
    waitingCustomers,
    addWaitingCustomer,
    updateWaitingCustomerStatus,
    removeWaitingCustomer,
    bookings,
    updateBookingStatus,
    userProfile,
    navigateTo,
    signOut,
    showToast,
  } = useApp();

  // Selected Salon (default to owned salon or initial or first salon)
  const defaultSalonId =
    initialSalonId || userProfile.ownedSalonId || salons[0]?.id || 'bombay-grooming-club';
  const [selectedSalonId, setSelectedSalonId] = useState<string>(defaultSalonId);
  const currentSalon = getSalonById(selectedSalonId) || salons[0];

  const [activeTab, setActiveTab] = useState<'waitlist' | 'bookings' | 'services' | 'settings'>(
    initialTab
  );

  // Live Wait status state
  const [waitMinutes, setWaitMinutes] = useState<number>(currentSalon?.waitStatus.minutes || 15);
  const [waitType, setWaitType] = useState<'live' | 'no-wait' | 'full' | 'moderate'>(
    currentSalon?.waitStatus.type || 'live'
  );

  // Walk-in customer modal state
  const [isAddWalkInOpen, setIsAddWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState(currentSalon?.services[0]?.id || '');
  const [walkInPartySize, setWalkInPartySize] = useState(1);
  const [walkInBarber, setWalkInBarber] = useState('Any available barber');
  const [walkInNotes, setWalkInNotes] = useState('');

  // Add/Edit Service modal state
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceCategory, setServiceCategory] = useState<
    'haircut' | 'beard' | 'combo' | 'shave' | 'specialty'
  >('haircut');
  const [servicePrice, setServicePrice] = useState(650);
  const [serviceDuration, setServiceDuration] = useState(45);
  const [serviceDesc, setServiceDesc] = useState('');

  // Edit Salon info state
  const [editSalonName, setEditSalonName] = useState(currentSalon?.name || '');
  const [editSalonTagline, setEditSalonTagline] = useState(currentSalon?.tagline || '');
  const [editSalonPhone, setEditSalonPhone] = useState(currentSalon?.phone || '');
  const [editSalonAddress, setEditSalonAddress] = useState(currentSalon?.address || '');
  const [editSalonNeighborhood, setEditSalonNeighborhood] = useState(
    currentSalon?.neighborhood || ''
  );
  const [editSalonCity, setEditSalonCity] = useState(currentSalon?.city || 'Mumbai');
  const [editSalonHours, setEditSalonHours] = useState(currentSalon?.openUntil || 'Open until 9:00 PM');
  const [editSalonVibe, setEditSalonVibe] = useState(currentSalon?.vibeDescription || '');

  // Filter salon specific data
  const salonWaitingCustomers = waitingCustomers.filter(
    (c) => c.salonId === currentSalon.id && (c.status === 'waiting' || c.status === 'in-chair')
  );
  const salonBookings = bookings.filter((b) => b.salonId === currentSalon.id);

  // Revenue estimates
  const completedOrBookedRevenue = salonBookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const waitingRevenue = salonWaitingCustomers.reduce((sum, c) => sum + (c.servicePrice || 500), 0);
  const estimatedTotalDailyRevenue = completedOrBookedRevenue + waitingRevenue;

  const handleBroadcastWaitStatus = () => {
    updateSalonWaitStatus(currentSalon.id, waitMinutes, waitType);
  };

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) {
      showToast('Please enter customer name');
      return;
    }

    const selectedSvc =
      currentSalon.services.find((s) => s.id === walkInServiceId) || currentSalon.services[0];

    addWaitingCustomer({
      salonId: currentSalon.id,
      customerName: walkInName.trim(),
      customerPhone: walkInPhone.trim() || '+91 98000 00000',
      serviceId: selectedSvc?.id || 'walk-in-svc',
      serviceName: selectedSvc?.name || 'Walk-in Haircut & Styling',
      servicePrice: selectedSvc?.price || 650,
      partySize: walkInPartySize,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedWaitMinutes: waitMinutes > 0 ? waitMinutes : 15,
      status: 'waiting',
      barberPreference: walkInBarber,
      notes: walkInNotes.trim() || 'Direct front-desk walk-in patron.',
      isWalkIn: true,
    });

    setWalkInName('');
    setWalkInPhone('');
    setWalkInNotes('');
    setIsAddWalkInOpen(false);
  };

  const handleOpenNewServiceModal = () => {
    setEditingServiceId(null);
    setServiceName('');
    setServiceCategory('haircut');
    setServicePrice(650);
    setServiceDuration(45);
    setServiceDesc('');
    setIsServiceModalOpen(true);
  };

  const handleOpenEditServiceModal = (svc: Service) => {
    setEditingServiceId(svc.id);
    setServiceName(svc.name);
    setServiceCategory(svc.category || 'haircut');
    setServicePrice(svc.price);
    setServiceDuration(svc.duration);
    setServiceDesc(svc.description || '');
    setIsServiceModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim()) {
      showToast('Please enter service name');
      return;
    }

    if (editingServiceId) {
      updateSalonService(currentSalon.id, {
        id: editingServiceId,
        name: serviceName.trim(),
        category: serviceCategory,
        price: Number(servicePrice),
        duration: Number(serviceDuration),
        description: serviceDesc.trim(),
      });
    } else {
      addSalonService(currentSalon.id, {
        name: serviceName.trim(),
        category: serviceCategory,
        price: Number(servicePrice),
        duration: Number(serviceDuration),
        description: serviceDesc.trim(),
      });
    }

    setIsServiceModalOpen(false);
  };

  const handleSaveSalonProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSalonDetails(currentSalon.id, {
      name: editSalonName,
      tagline: editSalonTagline,
      phone: editSalonPhone,
      address: editSalonAddress,
      neighborhood: editSalonNeighborhood,
      city: editSalonCity,
      openUntil: editSalonHours,
      vibeDescription: editSalonVibe,
    });
  };

  return (
    <div className="w-full min-h-screen bg-[#F4F3F0] text-[#1C1C1C] pb-24 font-sans">
      {/* Top Owner Header */}
      <header className="sticky top-0 z-30 bg-[#1C1C1C] text-[#F9F8F6] border-b border-[#333333] shadow-md px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#F9F8F6] text-[#1C1C1C] flex items-center justify-center font-serif font-bold italic text-base">
              BD
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-sans text-[8px] font-bold uppercase tracking-[0.25em] text-[#C5A880]">
                  Owner Operations Portal
                </span>
                <span className="bg-[#2D2B28] text-[#C5A880] text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 border border-[#444]">
                  {currentSalon.city}
                </span>
              </div>
              <h1 className="font-serif italic font-bold text-lg leading-tight text-[#F9F8F6] flex items-center gap-2">
                {currentSalon.name}
              </h1>
            </div>
          </div>

          {/* Salon Switcher & Action Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#2B2B2B] border border-[#3E3E3E] px-2 py-1">
              <span className="material-symbols-outlined text-[14px] text-[#A0A0A0] mr-1.5">store</span>
              <select
                value={selectedSalonId}
                onChange={(e) => {
                  setSelectedSalonId(e.target.value);
                  const s = getSalonById(e.target.value);
                  if (s) {
                    setWaitMinutes(s.waitStatus.minutes);
                    setWaitType(s.waitStatus.type);
                    setEditSalonName(s.name);
                    setEditSalonTagline(s.tagline || '');
                    setEditSalonPhone(s.phone);
                    setEditSalonAddress(s.address);
                    setEditSalonNeighborhood(s.neighborhood);
                    setEditSalonCity(s.city);
                    setEditSalonHours(s.openUntil);
                    setEditSalonVibe(s.vibeDescription);
                  }
                }}
                className="bg-transparent text-[#F9F8F6] text-xs font-medium outline-none cursor-pointer max-w-[140px] sm:max-w-[200px] truncate"
              >
                {salons.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#1C1C1C] text-[#F9F8F6]">
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => navigateTo({ name: 'explore' })}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#F9F8F6] text-[#1C1C1C] hover:bg-[#EAE8E3] px-3 py-1.5 transition-all shadow-sm"
              title="View Patron Directory Experience"
            >
              <span className="material-symbols-outlined text-[14px]">storefront</span>
              <span className="hidden sm:inline">Customer View</span>
            </button>

            <button
              onClick={signOut}
              className="text-[10px] font-bold uppercase tracking-wider text-[#A0A0A0] hover:text-[#F9F8F6] px-2 py-1.5 border border-[#3E3E3E] transition-all"
              title="Sign Out"
            >
              <span className="material-symbols-outlined text-[14px]">logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-3.5 shadow-xs">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
              Customers Waiting
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-serif italic font-bold text-2xl text-[#1C1C1C]">
                {salonWaitingCustomers.length}
              </span>
              <span className="font-mono text-[10px] text-[#7A7874]">
                ~{currentSalon.waitStatus.minutes}m wait
              </span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-3.5 shadow-xs">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
              Today's Bookings
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-serif italic font-bold text-2xl text-[#1C1C1C]">
                {salonBookings.length}
              </span>
              <span className="font-mono text-[10px] text-[#059669]">Confirmed</span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-3.5 shadow-xs">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
              Est. Daily Volume
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-mono font-bold text-xl text-[#1C1C1C]">
                ₹{estimatedTotalDailyRevenue.toLocaleString('en-IN')}
              </span>
              <span className="font-mono text-[10px] text-[#7A7874]">Live Total</span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-3.5 shadow-xs">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block mb-1">
              Salon Services
            </span>
            <div className="flex items-baseline justify-between">
              <span className="font-serif italic font-bold text-2xl text-[#1C1C1C]">
                {currentSalon.services.length}
              </span>
              <button
                onClick={() => {
                  setActiveTab('services');
                  handleOpenNewServiceModal();
                }}
                className="text-[9px] font-bold uppercase tracking-wider text-[#1C1C1C] underline hover:opacity-80"
              >
                + Add New
              </button>
            </div>
          </div>
        </section>

        {/* Live Wait Telemetry Broadcast Banner */}
        <section className="bg-[#FFFFFF] border border-[#1C1C1C] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DF] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#059669] animate-pulse"></span>
              <h2 className="font-serif italic font-bold text-sm text-[#1C1C1C]">
                Customer-Facing Live Wait Telemetry
              </h2>
            </div>
            <span className="font-mono text-[10px] text-[#7A7874]">
              Status: <span className="font-bold text-[#1C1C1C]">{currentSalon.waitStatus.label}</span> (Updated {currentSalon.waitStatus.updatedAt})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center pt-1">
            <div className="grid grid-cols-3 gap-1.5 sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setWaitType('no-wait');
                  setWaitMinutes(0);
                }}
                className={`py-2 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'no-wait' || waitMinutes === 0
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#F9F8F6] text-[#555555] border-[#E5E3DF] hover:bg-[#EAE8E3]'
                }`}
              >
                No Wait (0m)
              </button>

              <button
                type="button"
                onClick={() => {
                  setWaitType('live');
                  setWaitMinutes(15);
                }}
                className={`py-2 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'live' && waitMinutes > 0
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#F9F8F6] text-[#555555] border-[#E5E3DF] hover:bg-[#EAE8E3]'
                }`}
              >
                Live ({waitMinutes > 0 ? waitMinutes : 15}m)
              </button>

              <button
                type="button"
                onClick={() => {
                  setWaitType('full');
                  setWaitMinutes(45);
                }}
                className={`py-2 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'full'
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#F9F8F6] text-[#555555] border-[#E5E3DF] hover:bg-[#EAE8E3]'
                }`}
              >
                Capacity Full
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#1C1C1C] whitespace-nowrap">
                {waitMinutes} mins
              </span>
              <input
                type="range"
                min="0"
                max="60"
                step="5"
                value={waitMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setWaitMinutes(val);
                  if (val === 0) setWaitType('no-wait');
                  else setWaitType('live');
                }}
                className="w-full accent-[#1C1C1C]"
              />
            </div>

            <button
              onClick={handleBroadcastWaitStatus}
              className="py-2.5 px-4 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
            >
              Broadcast Queue Status
            </button>
          </div>
        </section>

        {/* Dashboard Navigation Tabs */}
        <div className="border-b border-[#E5E3DF] flex items-center justify-between">
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('waitlist')}
              className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'waitlist'
                  ? 'border-[#1C1C1C] text-[#1C1C1C]'
                  : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">groups</span>
              <span>Live Waitlist</span>
              <span className="bg-[#1C1C1C] text-[#F9F8F6] text-[9px] px-1.5 py-0.2 rounded-full ml-0.5">
                {salonWaitingCustomers.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('bookings')}
              className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'bookings'
                  ? 'border-[#1C1C1C] text-[#1C1C1C]'
                  : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              <span>Appointments</span>
              <span className="bg-[#E5E3DF] text-[#1C1C1C] text-[9px] px-1.5 py-0.2 rounded-full ml-0.5">
                {salonBookings.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('services')}
              className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'services'
                  ? 'border-[#1C1C1C] text-[#1C1C1C]'
                  : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">content_cut</span>
              <span>Services Menu</span>
              <span className="bg-[#E5E3DF] text-[#1C1C1C] text-[9px] px-1.5 py-0.2 rounded-full ml-0.5">
                {currentSalon.services.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'border-[#1C1C1C] text-[#1C1C1C]'
                  : 'border-transparent text-[#7A7874] hover:text-[#1C1C1C]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">storefront</span>
              <span>Salon Profile</span>
            </button>
          </div>

          {activeTab === 'waitlist' && (
            <button
              onClick={() => setIsAddWalkInOpen(true)}
              className="mb-2 py-1.5 px-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[14px]">person_add</span>
              <span>Add Walk-in Patron</span>
            </button>
          )}

          {activeTab === 'services' && (
            <button
              onClick={handleOpenNewServiceModal}
              className="mb-2 py-1.5 px-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              <span>Add Service</span>
            </button>
          )}
        </div>

        {/* TAB 1: LIVE WAITLIST & CUSTOMER DETAILS */}
        {activeTab === 'waitlist' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  Live Waiting Customers Queue ({salonWaitingCustomers.length})
                </h2>
                <p className="font-sans text-xs text-[#7A7874]">
                  Real-time patrons currently checked in and waiting in the studio lounge.
                </p>
              </div>
            </div>

            {salonWaitingCustomers.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-10 text-center space-y-3">
                <span className="material-symbols-outlined text-4xl text-[#A0A0A0]">chair</span>
                <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                  No Patrons Currently Waiting in Queue
                </h3>
                <p className="font-sans text-xs text-[#7A7874] max-w-sm mx-auto">
                  Your lounge is clear and all chairs are open for walk-ins. You can manually check in walk-in patrons below.
                </p>
                <button
                  onClick={() => setIsAddWalkInOpen(true)}
                  className="py-2.5 px-5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[14px]">person_add</span>
                  <span>Register Walk-in Customer</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {salonWaitingCustomers.map((customer, index) => {
                  const minutesAgo = Math.floor(
                    (Date.now() - (customer.checkInTimestamp || Date.now())) / 60000
                  );
                  const isInChair = customer.status === 'in-chair';

                  return (
                    <div
                      key={customer.id}
                      className={`bg-[#FFFFFF] border p-4 sm:p-5 transition-all shadow-xs ${
                        isInChair ? 'border-[#059669] bg-[#F7FDF9]' : 'border-[#E5E3DF]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Left: Position & Customer Details */}
                        <div className="flex items-start gap-3.5">
                          <div className="flex flex-col items-center justify-center">
                            <div
                              className={`w-9 h-9 flex items-center justify-center font-mono font-bold text-xs ${
                                isInChair
                                  ? 'bg-[#059669] text-[#FFFFFF]'
                                  : index === 0
                                  ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                                  : 'bg-[#F2F1EE] text-[#555555] border border-[#E5E3DF]'
                              }`}
                            >
                              {isInChair ? '💺' : `#${index + 1}`}
                            </div>
                            <span className="text-[8px] font-bold uppercase tracking-wider text-[#7A7874] mt-1">
                              {isInChair ? 'In Chair' : index === 0 ? 'Next Up' : 'Waiting'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                                {customer.customerName}
                              </h3>
                              {customer.partySize > 1 && (
                                <span className="bg-[#F2F1EE] text-[#555555] text-[9px] font-bold px-1.5 py-0.5 border border-[#E5E3DF]">
                                  Party of {customer.partySize}
                                </span>
                              )}
                              {customer.isWalkIn ? (
                                <span className="bg-[#EFEFEF] text-[#444444] text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5">
                                  Front-desk Walk-in
                                </span>
                              ) : (
                                <span className="bg-[#1C1C1C] text-[#F9F8F6] text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5">
                                  Online App Queue
                                </span>
                              )}
                            </div>

                            {/* Contact & Telemetry details */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#555555]">
                              <span className="font-mono font-medium text-[#1C1C1C] flex items-center gap-1">
                                <span className="material-symbols-outlined text-[13px] text-[#7A7874]">
                                  call
                                </span>
                                <a
                                  href={`tel:${customer.customerPhone}`}
                                  className="hover:underline"
                                >
                                  {customer.customerPhone}
                                </a>
                              </span>

                              {customer.customerEmail && (
                                <span className="font-sans text-[11px] text-[#7A7874] hidden md:inline">
                                  • {customer.customerEmail}
                                </span>
                              )}

                              <span className="font-sans text-[11px] text-[#7A7874]">
                                • Checked in {customer.joinedAt} ({minutesAgo > 0 ? `${minutesAgo}m ago` : 'just now'})
                              </span>
                            </div>

                            {/* Requested Service & Barber Preference */}
                            <div className="pt-1.5 flex flex-wrap items-center gap-2">
                              <span className="font-sans font-bold text-xs text-[#1C1C1C] bg-[#F9F8F6] px-2 py-0.5 border border-[#E5E3DF]">
                                ✂️ {customer.serviceName} (₹{customer.servicePrice})
                              </span>
                              {customer.barberPreference && (
                                <span className="font-sans text-xs text-[#555555]">
                                  Artisan: <span className="font-semibold text-[#1C1C1C]">{customer.barberPreference}</span>
                                </span>
                              )}
                            </div>

                            {customer.notes && (
                              <p className="font-sans text-xs text-[#7A7874] italic pt-1">
                                “{customer.notes}”
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Operational Actions */}
                        <div className="flex flex-wrap sm:flex-col items-end gap-1.5 sm:min-w-[170px] border-t sm:border-t-0 pt-2 sm:pt-0 border-[#E5E3DF]">
                          {!isInChair ? (
                            <button
                              onClick={() =>
                                updateWaitingCustomerStatus(customer.id, 'in-chair')
                              }
                              className="w-full py-2 px-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[14px]">chair</span>
                              <span>Seat in Chair</span>
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                updateWaitingCustomerStatus(customer.id, 'served')
                              }
                              className="w-full py-2 px-3 bg-[#059669] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                            >
                              <span className="material-symbols-outlined text-[14px]">check_circle</span>
                              <span>Mark Grooming Complete</span>
                            </button>
                          )}

                          <div className="flex items-center gap-1 w-full">
                            <button
                              onClick={() =>
                                showToast(`Simulated buzz alert sent to ${customer.customerPhone}`)
                              }
                              className="flex-1 py-1 px-2 border border-[#E5E3DF] hover:border-[#1C1C1C] text-[9px] font-bold uppercase tracking-wider text-[#1C1C1C] bg-[#FFFFFF] transition-all flex items-center justify-center gap-1"
                              title="Buzz patron phone when their chair is ready"
                            >
                              <span className="material-symbols-outlined text-[12px]">notifications_active</span>
                              <span>Buzz Patron</span>
                            </button>

                            <button
                              onClick={() => removeWaitingCustomer(customer.id)}
                              className="py-1 px-2 border border-[#E5E3DF] hover:border-red-600 hover:text-red-600 text-[9px] font-bold uppercase tracking-wider text-[#7A7874] bg-[#FFFFFF] transition-all"
                              title="Remove from queue"
                            >
                              <span className="material-symbols-outlined text-[12px]">close</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: APPOINTMENTS & RESERVATIONS */}
        {activeTab === 'bookings' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  Scheduled Reservations ({salonBookings.length})
                </h2>
                <p className="font-sans text-xs text-[#7A7874]">
                  Patron appointments booked in advance for {currentSalon.name}.
                </p>
              </div>
            </div>

            {salonBookings.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-10 text-center space-y-2">
                <span className="material-symbols-outlined text-4xl text-[#A0A0A0]">event_busy</span>
                <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                  No Scheduled Reservations Today
                </h3>
                <p className="font-sans text-xs text-[#7A7874]">
                  All slots are currently open for walk-ins and instant queue additions.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {salonBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#FFFFFF] border border-[#E5E3DF] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#1C1C1C] bg-[#F2F1EE] px-2 py-0.5">
                          {b.timeSlot}
                        </span>
                        <span className="font-sans text-xs text-[#7A7874]">{b.dateString}</span>
                        <span
                          className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 ${
                            b.status === 'confirmed'
                              ? 'bg-[#059669]/10 text-[#059669]'
                              : b.status === 'completed'
                              ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>

                      <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                        {b.customerName || 'Aarav Sharma'}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#555555]">
                        <span className="font-sans font-medium text-[#1C1C1C]">
                          Service: {b.service.name} (₹{b.totalPrice})
                        </span>
                        <span>• Master Artisan: {b.barberName}</span>
                        <span>• Ref: {b.referenceCode}</span>
                        {b.customerPhone && (
                          <span className="font-mono text-[#1C1C1C]">
                            • <a href={`tel:${b.customerPhone}`} className="hover:underline">{b.customerPhone}</a>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.status === 'confirmed' && (
                        <>
                          <button
                            onClick={() => updateBookingStatus(b.id, 'completed')}
                            className="py-1.5 px-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all"
                          >
                            Mark Completed
                          </button>
                          <button
                            onClick={() => updateBookingStatus(b.id, 'cancelled')}
                            className="py-1.5 px-2.5 border border-[#E5E3DF] hover:border-red-600 text-red-600 text-[10px] font-bold uppercase tracking-wider transition-all"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SERVICES MENU MANAGEMENT */}
        {activeTab === 'services' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  Salon Services Menu & Pricing ({currentSalon.services.length})
                </h2>
                <p className="font-sans text-xs text-[#7A7874]">
                  Manage the grooming treatments, package durations, and prices in INR offered to patrons.
                </p>
              </div>

              <button
                onClick={handleOpenNewServiceModal}
                className="py-2 px-3.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {currentSalon.services.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-[#FFFFFF] border border-[#E5E3DF] p-4 flex flex-col justify-between space-y-3 shadow-xs hover:border-[#1C1C1C] transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="bg-[#F2F1EE] text-[#555555] text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 border border-[#E5E3DF]">
                          {svc.category || 'haircut'}
                        </span>
                        <h3 className="font-serif italic font-bold text-base text-[#1C1C1C] mt-1">
                          {svc.name}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-base text-[#1C1C1C]">
                          ₹{svc.price}
                        </span>
                        <span className="font-sans text-[10px] text-[#7A7874] block">
                          {svc.duration} mins
                        </span>
                      </div>
                    </div>

                    <p className="font-sans text-xs text-[#555555] leading-relaxed">
                      {svc.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E5E3DF] flex items-center justify-between">
                    <span className="font-mono text-[9px] text-[#7A7874]">ID: {svc.id}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditServiceModal(svc)}
                        className="text-[9px] font-bold uppercase tracking-wider text-[#1C1C1C] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteSalonService(currentSalon.id, svc.id)}
                        className="text-[9px] font-bold uppercase tracking-wider text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: SALON PROFILE & SETTINGS */}
        {activeTab === 'settings' && (
          <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-6 space-y-6 shadow-xs">
            <div>
              <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874] block mb-1">
                Atelier Registry
              </span>
              <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">
                Salon Profile & Operational Settings
              </h2>
            </div>

            <form onSubmit={handleSaveSalonProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Salon / Atelier Name
                  </label>
                  <input
                    type="text"
                    value={editSalonName}
                    onChange={(e) => setEditSalonName(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Direct Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editSalonPhone}
                    onChange={(e) => setEditSalonPhone(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Tagline / Catchphrase
                </label>
                <input
                  type="text"
                  value={editSalonTagline}
                  onChange={(e) => setEditSalonTagline(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Full Street Address
                  </label>
                  <input
                    type="text"
                    value={editSalonAddress}
                    onChange={(e) => setEditSalonAddress(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    City (India)
                  </label>
                  <select
                    value={editSalonCity}
                    onChange={(e) => setEditSalonCity(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="New Delhi">New Delhi</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Pune">Pune</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Jaipur">Jaipur</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Operating Hours Schedule
                </label>
                <input
                  type="text"
                  value={editSalonHours}
                  onChange={(e) => setEditSalonHours(e.target.value)}
                  placeholder="e.g. Open until 9:00 PM"
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Studio Atmosphere & Vibe Description
                </label>
                <textarea
                  rows={3}
                  value={editSalonVibe}
                  onChange={(e) => setEditSalonVibe(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
              >
                Save Salon Profile Record
              </button>
            </form>
          </section>
        )}
      </main>

      {/* MODAL: ADD WALK-IN PATRON */}
      {isAddWalkInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className="w-full max-w-md bg-[#FFFFFF] border border-[#1C1C1C] p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-baseline pb-2 border-b border-[#E5E3DF]">
              <div>
                <span className="font-sans text-[8px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
                  Front-Desk Desk Intake
                </span>
                <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  Register Walk-in Patron to Queue
                </h3>
              </div>
              <button
                onClick={() => setIsAddWalkInOpen(false)}
                className="w-7 h-7 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <form onSubmit={handleAddWalkIn} className="space-y-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Patron Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Siddharth Rao"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Mobile Phone Number (+91)
                </label>
                <input
                  type="tel"
                  placeholder="+91 98XXX XXXXX"
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Select Service *
                  </label>
                  <select
                    value={walkInServiceId}
                    onChange={(e) => setWalkInServiceId(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  >
                    {currentSalon.services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (₹{s.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Party Size
                  </label>
                  <select
                    value={walkInPartySize}
                    onChange={(e) => setWalkInPartySize(Number(e.target.value))}
                    className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  >
                    <option value={1}>1 Patron</option>
                    <option value={2}>2 Patrons</option>
                    <option value={3}>3 Patrons</option>
                    <option value={4}>4+ Patrons</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Artisan Preference
                </label>
                <select
                  value={walkInBarber}
                  onChange={(e) => setWalkInBarber(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                >
                  <option value="Any available barber">Any available master artisan</option>
                  {currentSalon.barbers.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.title})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Grooming Notes / Preferences
                </label>
                <input
                  type="text"
                  placeholder="e.g. Skin fade, seated in lounge"
                  value={walkInNotes}
                  onChange={(e) => setWalkInNotes(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddWalkInOpen(false)}
                  className="w-1/3 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:border-[#1C1C1C]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  Add to Waiting Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT SERVICE */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div
            className="w-full max-w-md bg-[#FFFFFF] border border-[#1C1C1C] p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-baseline pb-2 border-b border-[#E5E3DF]">
              <div>
                <span className="font-sans text-[8px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
                  Menu Configuration
                </span>
                <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  {editingServiceId ? 'Edit Salon Service' : 'Add New Salon Service'}
                </h3>
              </div>
              <button
                onClick={() => setIsServiceModalOpen(false)}
                className="w-7 h-7 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Beard Sculpt & Line-up"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Category
                  </label>
                  <select
                    value={serviceCategory}
                    onChange={(e) =>
                      setServiceCategory(
                        e.target.value as 'haircut' | 'beard' | 'combo' | 'shave' | 'specialty'
                      )
                    }
                    className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  >
                    <option value="haircut">Haircut</option>
                    <option value="beard">Beard</option>
                    <option value="shave">Shave</option>
                    <option value="combo">Combo</option>
                    <option value="specialty">Specialty</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={servicePrice}
                    onChange={(e) => setServicePrice(Number(e.target.value))}
                    className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Duration (Min)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="180"
                    step="5"
                    required
                    value={serviceDuration}
                    onChange={(e) => setServiceDuration(Number(e.target.value))}
                    className="w-full bg-[#F9F8F6] px-2 py-2 text-xs font-semibold text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                  Service Description & Included Treatments
                </label>
                <textarea
                  rows={3}
                  placeholder="Includes hot towel steam, scalp exfoliation, razor neck finish..."
                  value={serviceDesc}
                  onChange={(e) => setServiceDesc(e.target.value)}
                  className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="w-1/3 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:border-[#1C1C1C]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  {editingServiceId ? 'Save Changes' : 'Add to Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
