import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';
import { Service } from '../types';

interface SelectTimeViewProps {
  salonId: string;
  serviceId: string;
  barberId?: string;
}

export const SelectTimeView: React.FC<SelectTimeViewProps> = ({
  salonId,
  serviceId,
  barberId,
}) => {
  const { getSalonById, createBooking, navigateTo, showToast, userProfile } = useApp();

  const salon = getSalonById(salonId);
  const service: Service =
    salon?.services.find((s) => s.id === serviceId) ||
    salon?.services[0] || {
      id: 'default',
      name: 'Classic Haircut',
      description: 'Precision haircut with organic wash.',
      duration: 45,
      price: 45,
    };

  const selectedBarber =
    salon?.barbers.find((b) => b.id === barberId) || salon?.barbers[0] || {
      id: 'barber-default',
      name: 'David M.',
      title: 'Master Stylist',
    };

  // Dates
  const dateOptions = [
    { day: 'Tue', date: '12', full: 'Tue, Oct 12', key: '2026-10-12' },
    { day: 'Wed', date: '13', full: 'Wed, Oct 13', key: '2026-10-13' },
    { day: 'Thu', date: '14', full: 'Thu, Oct 14', key: '2026-10-14' },
    { day: 'Fri', date: '15', full: 'Fri, Oct 15', key: '2026-10-15' },
    { day: 'Sat', date: '16', full: 'Sat, Oct 16', key: '2026-10-16' },
    { day: 'Sun', date: '17', full: 'Sun, Oct 17', key: '2026-10-17' },
  ];

  const [selectedDate, setSelectedDate] = useState(dateOptions[2]); // Thu 14 default per design
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('02:00 PM');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const morningSlots = [
    { time: '09:00 AM', disabled: true },
    { time: '09:45 AM', disabled: false },
    { time: '10:30 AM', disabled: false },
    { time: '11:15 AM', disabled: false },
    { time: '11:45 AM', disabled: false },
  ];

  const afternoonSlots = [
    { time: '12:30 PM', disabled: false },
    { time: '01:15 PM', disabled: false },
    { time: '02:00 PM', disabled: false },
    { time: '02:45 PM', disabled: false },
    { time: '03:30 PM', disabled: true },
  ];

  const handleConfirm = () => {
    if (!salon) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const newBooking = createBooking({
        salonId: salon.id,
        salonName: salon.name,
        salonAddress: salon.address,
        salonImage: salon.heroImage,
        mapImage: salon.mapImage,
        service: service,
        barberName: selectedBarber.name,
        barberAvatar: 'avatar' in selectedBarber ? (selectedBarber as { avatar: string }).avatar : undefined,
        dateString: selectedDate.full,
        dateKey: selectedDate.key,
        timeSlot: selectedTimeSlot,
        totalPrice: service.price,
      });

      setIsSubmitting(false);
      showToast('Appointment reserved successfully!');
      navigateTo({ name: 'booking-confirmed', bookingId: newBooking.id });
    }, 400);
  };

  return (
    <div className="bg-[#F9F8F6] text-[#1C1C1C] min-h-screen flex flex-col pb-36">
      {/* Top App Bar */}
      <TopAppBar type="select-time" />

      {/* Main Content */}
      <main className="flex-grow px-4 pt-4 space-y-7 max-w-2xl mx-auto w-full">
        {/* Selected Service Context */}
        <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-4 flex items-center space-x-4">
          <div className="w-14 h-14 bg-[#EAE8E3] border border-[#E5E3DF] overflow-hidden flex-shrink-0">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAchZFXkmtBZGnLiNDQoSg4zzDyioHDDQw5EYLrmV7EHNdgFydMV76EHAPiU_eCEaRpc3Mi7oEzOA7f1RuDbHubtfIao8ZJtUFkfoMUEIVgOkXy3zfpyng9-c5-W9JDFA4bl8i5gimCoRv3fo9tzYmdVracN6lYaG07dnaztx2GOhcLjDMrvYeMdHchETdgMZBQcklGBWu2al-kFf4X5wQu-cnSBmZw2LmAupLKGnkf6QJctCYKVvG5"
              alt={service.name}
              className="w-full h-full object-cover grayscale-[20%]"
            />
          </div>
          <div className="flex-grow">
            <div className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
              Service Selection
            </div>
            <h2 className="font-serif italic font-bold text-base text-[#1C1C1C]">
              {service.name}
            </h2>
            <p className="font-sans text-xs text-[#555555] mt-0.5">
              {service.duration} mins • Stylist: {selectedBarber.name}
            </p>
          </div>
          <div className="flex-shrink-0 font-mono font-bold text-lg text-[#1C1C1C]">
            ₹{service.price}
          </div>
        </section>

        {/* Patron Info & Sign In Link */}
        <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#1C1C1C] text-[18px]">
              {userProfile.isLoggedIn !== false ? 'account_circle' : 'person_outline'}
            </span>
            <div>
              <span className="font-sans text-[8px] font-bold uppercase tracking-[0.2em] text-[#7A7874] block">
                Booking Patron
              </span>
              <span className="font-serif italic font-bold text-xs text-[#1C1C1C]">
                {userProfile.isLoggedIn !== false ? userProfile.name : 'Guest Patron'}
              </span>
            </div>
          </div>

          {userProfile.isLoggedIn === false ? (
            <button
              onClick={() =>
                navigateTo({
                  name: 'auth',
                  mode: 'signin',
                  returnTo: { name: 'select-time', salonId, serviceId, barberId },
                })
              }
              className="text-[9px] font-bold uppercase tracking-wider text-[#1C1C1C] underline hover:opacity-80"
            >
              Sign In for Priority
            </button>
          ) : (
            <span className="text-[9px] font-mono text-[#7A7874] font-medium truncate max-w-[120px]">
              {userProfile.phone}
            </span>
          )}
        </section>

        {/* Date Picker */}
        <section>
          <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
            <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">Select Date</h3>
            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">OCTOBER 2026</span>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {dateOptions.map((item) => {
              const isActive = selectedDate.date === item.date;
              return (
                <button
                  key={item.date}
                  onClick={() => setSelectedDate(item)}
                  className={`py-3 flex flex-col items-center justify-center border transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                      : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
                  }`}
                >
                  <span
                    className={`font-sans text-[9px] uppercase tracking-wider mb-0.5 ${
                      isActive ? 'text-[#999999]' : 'text-[#7A7874]'
                    }`}
                  >
                    {item.day}
                  </span>
                  <span className="font-mono text-base font-bold">{item.date}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Time Slots: Morning */}
        <section>
          <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
            <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
              Morning Sessions
            </h3>
            <span className="font-sans text-[9px] uppercase tracking-wider text-[#7A7874]">09:00 — 12:00</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {morningSlots.map((slot) => {
              const isSelected = selectedTimeSlot === slot.time;
              if (slot.disabled) {
                return (
                  <button
                    key={slot.time}
                    disabled
                    className="py-2.5 bg-[#F2F1EE] text-[#999999] opacity-40 cursor-not-allowed font-mono text-xs border border-[#E5E3DF] line-through"
                  >
                    {slot.time}
                  </button>
                );
              }
              return (
                <button
                  key={slot.time}
                  onClick={() => setSelectedTimeSlot(slot.time)}
                  className={`py-2.5 font-mono text-xs border transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C] font-bold ring-1 ring-[#1C1C1C]'
                      : 'bg-[#FFFFFF] text-[#1C1C1C] hover:border-[#1C1C1C] border-[#E5E3DF]'
                  }`}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </section>

        {/* Time Slots: Afternoon */}
        <section className="pb-8">
          <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
            <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
              Afternoon Sessions
            </h3>
            <span className="font-sans text-[9px] uppercase tracking-wider text-[#7A7874]">12:00 — 17:00</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {afternoonSlots.map((slot) => {
              const isSelected = selectedTimeSlot === slot.time;
              if (slot.disabled) {
                return (
                  <button
                    key={slot.time}
                    disabled
                    className="py-2.5 bg-[#F2F1EE] text-[#999999] opacity-40 cursor-not-allowed font-mono text-xs border border-[#E5E3DF] line-through"
                  >
                    {slot.time}
                  </button>
                );
              }
              return (
                <button
                  key={slot.time}
                  onClick={() => setSelectedTimeSlot(slot.time)}
                  className={`py-2.5 font-mono text-xs border transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C] font-bold ring-1 ring-[#1C1C1C]'
                      : 'bg-[#FFFFFF] text-[#1C1C1C] hover:border-[#1C1C1C] border-[#E5E3DF]'
                  }`}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Fixed Bottom Summary Action */}
      <div className="fixed bottom-0 left-0 w-full bg-[#F9F8F6]/95 backdrop-blur-md border-t border-[#E5E3DF] p-4 pb-6 z-50 max-w-2xl mx-auto right-0">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">Total Amount</span>
            <span className="font-mono font-bold text-xl text-[#1C1C1C]">
              ₹{service.price}
            </span>
          </div>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="bg-[#1C1C1C] text-[#F9F8F6] font-sans font-bold uppercase tracking-[0.2em] text-xs py-3 px-8 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-[#F9F8F6] border-t-transparent rounded-full animate-spin"></span>
                Processing...
              </span>
            ) : (
              <span>Confirm Reservation</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
