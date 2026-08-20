import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';

export const BookingsView: React.FC = () => {
  const {
    bookings,
    setActiveManageBooking,
    setActiveCalendarBooking,
    setActiveDirectionsSalon,
    getSalonById,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const upcomingBookings = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'in-progress'
  );
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled'
  );

  const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  return (
    <div className="w-full min-h-screen bg-[#F9F8F6] text-[#1C1C1C] pb-28">
      <TopAppBar type="explore" />

      <main className="w-full max-w-2xl mx-auto px-4 pt-4 space-y-5">
        <div className="flex justify-between items-baseline pb-2 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Personal Ledger
            </span>
            <h1 className="font-serif italic font-bold text-2xl text-[#1C1C1C]">Reservations</h1>
          </div>
          <button
            onClick={() => navigateTo({ name: 'explore' })}
            className="px-3.5 py-1.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all"
          >
            + New Booking
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-1 flex gap-1">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition-all ${
              activeTab === 'upcoming'
                ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                : 'text-[#7A7874] hover:text-[#1C1C1C]'
            }`}
          >
            Upcoming ({upcomingBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition-all ${
              activeTab === 'past'
                ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                : 'text-[#7A7874] hover:text-[#1C1C1C]'
            }`}
          >
            Past Archive ({pastBookings.length})
          </button>
        </div>

        {/* Bookings List */}
        {displayedBookings.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-8 text-center space-y-3">
            <span className="material-symbols-outlined text-3xl text-[#7A7874]">
              calendar_today
            </span>
            <p className="font-serif italic font-bold text-base text-[#1C1C1C]">
              No {activeTab} reservations found
            </p>
            <p className="font-sans text-xs text-[#555555]">
              Explore the studio directory to reserve with master artisans.
            </p>
            <button
              onClick={() => navigateTo({ name: 'explore' })}
              className="mt-2 px-5 py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em]"
            >
              Explore Salons
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedBookings.map((b) => {
              const salon = getSalonById(b.salonId);
              const isConfirmed = b.status === 'confirmed';

              return (
                <div
                  key={b.id}
                  className="bg-[#FFFFFF] border border-[#E5E3DF] p-4 space-y-3 hover:border-[#1C1C1C] transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3 items-center">
                      <img
                        src={b.salonImage}
                        alt={b.salonName}
                        className="w-13 h-13 object-cover border border-[#E5E3DF] grayscale-[20%] flex-shrink-0"
                      />
                      <div>
                        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#7A7874]">
                          REF: {b.referenceCode}
                        </span>
                        <h3 className="font-serif italic font-bold text-base text-[#1C1C1C] mt-0.5">
                          {b.salonName}
                        </h3>
                        <p className="font-sans text-xs text-[#555555]">{b.salonAddress}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] px-2 py-0.5 font-bold uppercase tracking-wider ${
                        b.status === 'confirmed'
                          ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                          : b.status === 'cancelled'
                          ? 'bg-[#F2F1EE] text-[#999999] line-through'
                          : 'bg-[#F2F1EE] text-[#555555]'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="bg-[#F9F8F6] p-3 grid grid-cols-2 gap-2 text-xs border border-[#E5E3DF]">
                    <div>
                      <span className="font-sans text-[#7A7874] block text-[9px] uppercase tracking-wider">Artisan & Service:</span>
                      <strong className="font-serif italic text-[#1C1C1C]">
                        {b.service.name} ({b.barberName})
                      </strong>
                    </div>
                    <div>
                      <span className="font-sans text-[#7A7874] block text-[9px] uppercase tracking-wider">Date & Time:</span>
                      <strong className="font-mono font-bold text-[#1C1C1C]">
                        {b.dateString} • {b.timeSlot}
                      </strong>
                    </div>
                  </div>

                  {/* Actions */}
                  {isConfirmed && (
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => setActiveManageBooking(b)}
                        className="flex-1 py-2 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center justify-center gap-1.5 transition-all"
                      >
                        <span className="material-symbols-outlined text-[14px]">edit_calendar</span>
                        Manage
                      </button>

                      <button
                        onClick={() => setActiveCalendarBooking(b)}
                        className="py-2 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center justify-center gap-1.5 transition-all"
                        title="Add to calendar"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          event
                        </span>
                        Calendar
                      </button>

                      {salon && (
                        <button
                          onClick={() => setActiveDirectionsSalon(salon)}
                          className="py-2 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center justify-center gap-1.5 transition-all"
                          title="Get directions"
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            directions
                          </span>
                          Map
                        </button>
                      )}
                    </div>
                  )}

                  {!isConfirmed && (
                    <button
                      onClick={() => navigateTo({ name: 'salon-detail', salonId: b.salonId })}
                      className="w-full py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em]"
                    >
                      Book Again
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
