import React from 'react';
import { useApp } from '../context/AppContext';

export const BottomNavBar: React.FC = () => {
  const { currentScreen, navigateTo, bookings, activeWaitlist, userProfile } = useApp();

  // Hide on transaction, auth, and owner-dashboard screens
  if (
    currentScreen.name === 'select-time' ||
    currentScreen.name === 'booking-confirmed' ||
    currentScreen.name === 'auth' ||
    currentScreen.name === 'owner-dashboard'
  ) {
    return null;
  }

  const upcomingBookingsCount = bookings.filter((b) => b.status === 'confirmed').length;
  const isWaitlistActive = !!activeWaitlist && activeWaitlist.status === 'waiting';

  const isExplore = currentScreen.name === 'explore' || currentScreen.name === 'salon-detail';
  const isBookings = currentScreen.name === 'bookings';
  const isWaitlist = currentScreen.name === 'waitlist';
  const isProfile = currentScreen.name === 'profile';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#F9F8F6]/95 backdrop-blur-md border-t border-[#E5E3DF] max-w-2xl mx-auto shadow-lg">
      <div className="w-full grid grid-cols-4 items-center pt-2 pb-4 px-2">
        {/* Explore Tab */}
        <button
          onClick={() => navigateTo({ name: 'explore' })}
          className={`flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
            isExplore ? 'text-[#1C1C1C]' : 'text-[#999999] hover:text-[#1C1C1C]'
          }`}
        >
          <span
            className="material-symbols-outlined text-[22px]"
            style={{ fontVariationSettings: isExplore ? "'FILL' 1" : "'FILL' 0" }}
          >
            explore
          </span>
          <span
            className={`font-sans text-[9px] uppercase tracking-[0.15em] mt-1 ${
              isExplore ? 'font-black border-b border-[#1C1C1C] pb-0.5' : 'font-semibold'
            }`}
          >
            Explore
          </span>
        </button>

        {/* Bookings Tab */}
        <button
          onClick={() => navigateTo({ name: 'bookings' })}
          className={`relative flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
            isBookings ? 'text-[#1C1C1C]' : 'text-[#999999] hover:text-[#1C1C1C]'
          }`}
        >
          {upcomingBookingsCount > 0 && (
            <span className="absolute top-0 right-4 w-4 h-4 rounded-full bg-[#1C1C1C] text-[#F9F8F6] text-[9px] flex items-center justify-center font-bold font-mono">
              {upcomingBookingsCount}
            </span>
          )}
          <span
            className="material-symbols-outlined text-[22px]"
            style={{ fontVariationSettings: isBookings ? "'FILL' 1" : "'FILL' 0" }}
          >
            calendar_today
          </span>
          <span
            className={`font-sans text-[9px] uppercase tracking-[0.15em] mt-1 ${
              isBookings ? 'font-black border-b border-[#1C1C1C] pb-0.5' : 'font-semibold'
            }`}
          >
            Bookings
          </span>
        </button>

        {/* Waitlist Tab */}
        <button
          onClick={() => navigateTo({ name: 'waitlist' })}
          className={`relative flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
            isWaitlist ? 'text-[#1C1C1C]' : 'text-[#999999] hover:text-[#1C1C1C]'
          }`}
        >
          {isWaitlistActive && (
            <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-[#1C1C1C] animate-ping" />
          )}
          <span
            className="material-symbols-outlined text-[22px]"
            style={{ fontVariationSettings: isWaitlist ? "'FILL' 1" : "'FILL' 0" }}
          >
            hourglass_empty
          </span>
          <span
            className={`font-sans text-[9px] uppercase tracking-[0.15em] mt-1 ${
              isWaitlist ? 'font-black border-b border-[#1C1C1C] pb-0.5' : 'font-semibold'
            }`}
          >
            Waitlist
          </span>
        </button>

        {/* Profile / Account Tab */}
        <button
          onClick={() => navigateTo({ name: 'profile' })}
          className={`flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
            isProfile ? 'text-[#1C1C1C]' : 'text-[#999999] hover:text-[#1C1C1C]'
          }`}
        >
          <span
            className="material-symbols-outlined text-[22px]"
            style={{ fontVariationSettings: isProfile ? "'FILL' 1" : "'FILL' 0" }}
          >
            {userProfile.role === 'owner' ? 'store' : 'person'}
          </span>
          <span
            className={`font-sans text-[9px] uppercase tracking-[0.15em] mt-1 ${
              isProfile ? 'font-black border-b border-[#1C1C1C] pb-0.5' : 'font-semibold'
            }`}
          >
            {userProfile.role === 'owner' ? 'Owner Hub' : 'Profile'}
          </span>
        </button>
      </div>
    </nav>
  );
};
