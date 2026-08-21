import React from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';

interface BookingConfirmedViewProps {
  bookingId: string;
}

export const BookingConfirmedView: React.FC<BookingConfirmedViewProps> = ({ bookingId }) => {
  const {
    bookings,
    getSalonById,
    navigateTo,
    setActiveCalendarBooking,
    setActiveManageBooking,
    setActiveDirectionsSalon,
  } = useApp();

  const booking = bookings.find((b) => b.id === bookingId) || bookings[0];
  const salon = booking ? getSalonById(booking.salonId) : null;

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] p-8 text-center text-[#1C1C1C]">
        <p className="font-serif italic text-base">Reservation record not found.</p>
        <button
          onClick={() => navigateTo({ name: 'explore' })}
          className="mt-4 px-5 py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em]"
        >
          Return to Directory
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F8F6] text-[#1C1C1C] font-sans min-h-screen flex flex-col items-center pb-44">
      {/* Top Navigation */}
      <TopAppBar type="confirmed" />

      <main className="w-full max-w-md mx-auto px-4 py-4 flex-1 flex flex-col">
        {/* Confirmation Header */}
        <div className="flex flex-col items-center text-center mb-6 pt-2">
          <div className="w-12 h-12 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center mb-4 border border-[#1C1C1C]">
            <span className="material-symbols-outlined text-2xl text-[#F9F8F6]">
              check
            </span>
          </div>
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874] mb-1">
            Confirmed Reservation
          </span>
          <h2 className="font-serif italic text-2xl font-bold text-[#1C1C1C] mb-1.5">
            Appointment Booked
          </h2>
          <p className="text-[#555555] font-sans text-xs max-w-xs leading-relaxed">
            Your appointment has been registered with the atelier. Confirmation dispatch completed.
          </p>
          <div className="mt-3 text-[10px] font-mono font-bold text-[#1C1C1C] bg-[#FFFFFF] border border-[#E5E3DF] px-3 py-1 uppercase tracking-wider">
            REF: {booking.referenceCode}
          </div>
        </div>

        {/* Appointment Summary Card */}
        <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-5 mb-5 shadow-xs">
          <div className="flex items-center gap-3.5 mb-4 pb-4 border-b border-[#E5E3DF]">
            <img
              src={booking.salonImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuClos-GmjW_p3gu7dm5tKxzBBWA5GtFP5WMQx9iEl0z97kDUivIQG06fsvTa1Hq5cJRzibRU1fHpTo7iofuKpUxhpJxXH9GrjZT5mrWxCLIxB80iSFKEfNGgqePoUwldDALezHnY7wcpsLelxjKw02hj4f4Z-ZmxIskgaumlq6guzjQ2cAqDEQOC6iIpfsWogox1lNpt_n8IoTOSf9OGI-0_Rbfu_e9HXvOhtAuNRfxe9v2np-TxkUK'}
              alt={booking.salonName}
              className="w-14 h-14 object-cover border border-[#E5E3DF] grayscale-[20%] flex-shrink-0"
            />
            <div>
              <div className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
                Establishment
              </div>
              <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                {booking.salonName}
              </h3>
              <p className="text-[#555555] text-xs flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[14px] text-[#1C1C1C]">
                  location_on
                </span>
                {booking.salonAddress}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E3DF]/50">
              <span className="font-sans uppercase tracking-wider text-[10px] text-[#7A7874]">Stylist</span>
              <span className="font-serif italic font-bold text-[#1C1C1C] text-sm">{booking.barberName}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-[#E5E3DF]/50">
              <span className="font-sans uppercase tracking-wider text-[10px] text-[#7A7874]">Date</span>
              <span className="font-mono font-semibold text-[#1C1C1C]">{booking.dateString}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-[#E5E3DF]/50">
              <span className="font-sans uppercase tracking-wider text-[10px] text-[#7A7874]">Scheduled Time</span>
              <span className="font-mono font-bold text-[#1C1C1C]">{booking.timeSlot}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-sans uppercase tracking-wider text-[10px] text-[#7A7874]">Service</span>
              <span className="font-serif italic font-bold text-[#1C1C1C] text-sm">{booking.service.name} (₹{booking.service.price})</span>
            </div>
          </div>
        </div>

        {/* Mini Map */}
        <div className="mb-5 border border-[#E5E3DF] h-36 relative overflow-hidden bg-[#EAE8E3]">
          <img
            src={booking.mapImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4cd_vvBMpgrUBmwdEzsTBMce2q9MrZW1u3AI6tibkCyTIE-VO6G3r5o5BWxA3X32L9JCSxf6SOON2pfqJCAAQpCk6uhJrcB5AAOYftY9nKG_pwYLbIzjRh3UGmW_HAmMxzWponfl-cdpNJ-xdcQzVypG1ffts9GPhtcItYwJnJ7anX33ecL6nXW1JyFm-zTCDT7X7fFJV4kjkaCe64ceV-_nI_sjyiwvM7ziaZSsGJcnnm5bKFLre'}
            alt="Salon location map"
            className="w-full h-full object-cover grayscale-[30%]"
          />
          <button
            onClick={() => {
              if (salon) {
                setActiveDirectionsSalon(salon);
              } else {
                setActiveDirectionsSalon({
                  id: booking.salonId,
                  name: booking.salonName,
                  address: booking.salonAddress,
                  neighborhood: 'Downtown',
                  distance: '0.9 mi',
                  distanceMiles: 0.9,
                  rating: 4.8,
                  reviewCount: 90,
                  openUntil: 'Open until 8PM',
                  isOpen: true,
                  heroImage: booking.salonImage,
                  thumbnailImage: booking.salonImage,
                  mapImage: booking.mapImage,
                  waitStatus: { type: 'live', minutes: 5, label: '5 min wait', updatedAt: 'Now', isFresh: true },
                  tags: [],
                  vibeDescription: '',
                  services: [booking.service],
                  barbers: [],
                  phone: '(555) 019-2831',
                  coordinates: { lat: 40.7128, lng: -74.006 },
                });
              }
            }}
            className="absolute bottom-2.5 right-2.5 bg-[#1C1C1C] text-[#F9F8F6] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[14px]">directions</span>
            Directions
          </button>
        </div>
      </main>

      {/* Action Buttons (Fixed Bottom) */}
      <div className="fixed bottom-0 left-0 w-full bg-[#F9F8F6]/95 backdrop-blur-md border-t border-[#E5E3DF] p-4 z-50 flex flex-col gap-2 max-w-md mx-auto left-1/2 -translate-x-1/2">
        <button
          onClick={() => setActiveCalendarBooking(booking)}
          className="w-full bg-[#1C1C1C] text-[#F9F8F6] py-3 text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px]">event</span>
          Add to Calendar
        </button>
        <button
          onClick={() => setActiveManageBooking(booking)}
          className="w-full bg-[#FFFFFF] text-[#1C1C1C] border border-[#E5E3DF] py-3 text-xs font-bold uppercase tracking-[0.2em] hover:border-[#1C1C1C] active:scale-95 transition-all"
        >
          Manage Booking
        </button>
      </div>
    </div>
  );
};
