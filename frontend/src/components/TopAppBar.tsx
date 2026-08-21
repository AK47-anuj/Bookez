import React from 'react';
import { useApp } from '../context/AppContext';

interface TopAppBarProps {
  type?: 'explore' | 'detail' | 'select-time' | 'confirmed';
  title?: string;
  salonId?: string;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ type = 'explore', salonId }) => {
  const {
    goBack,
    navigateTo,
    toggleFavorite,
    isFavorite,
    setIsFilterModalOpen,
    filters,
    userProfile,
  } = useApp();

  const isOwner = userProfile.role === 'owner' || userProfile.role === 'partner';

  if (type === 'detail' && salonId) {
    const favorited = isFavorite(salonId);
    return (
      <header className="sticky top-0 z-40 bg-[#F9F8F6]/95 backdrop-blur-md w-full px-6 py-4 flex justify-between items-center max-w-2xl mx-auto border-b border-[#E5E3DF]">
        <button
          onClick={goBack}
          aria-label="Back"
          className="w-9 h-9 rounded-full border border-[#E5E3DF] flex items-center justify-center text-[#1C1C1C] hover:bg-[#F2F1EE] active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#999999]">Barberz Archiv™</span>
          <span className="font-serif italic font-bold text-[#1C1C1C] text-lg tracking-tight">Salon Directory</span>
        </div>
        <button
          onClick={() => toggleFavorite(salonId)}
          aria-label="Favorite"
          className={`w-9 h-9 rounded-full border border-[#E5E3DF] flex items-center justify-center active:scale-95 transition-all ${
            favorited ? 'text-[#1C1C1C] bg-[#EAE8E3]' : 'text-[#1C1C1C] hover:bg-[#F2F1EE]'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[18px] ${favorited ? 'fill' : ''}`}
            style={{ fontVariationSettings: favorited ? "'FILL' 1" : "'FILL' 0" }}
          >
            {favorited ? 'favorite' : 'favorite_border'}
          </span>
        </button>
      </header>
    );
  }

  if (type === 'select-time') {
    return (
      <header className="w-full top-0 sticky z-40 bg-[#F9F8F6] border-b border-[#E5E3DF]">
        <div className="flex justify-between items-center px-6 py-4 w-full max-w-2xl mx-auto">
          <button
            onClick={goBack}
            aria-label="Back"
            className="w-9 h-9 rounded-full border border-[#E5E3DF] text-[#1C1C1C] hover:bg-[#F2F1EE] transition-colors active:scale-95 flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="flex flex-col items-center">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#999999]">Schedule</span>
            <h1 className="font-serif italic font-bold text-[#1C1C1C] text-lg">Select Date & Time</h1>
          </div>
          <div className="w-9"></div>
        </div>
      </header>
    );
  }

  if (type === 'confirmed') {
    return (
      <header className="w-full top-0 sticky bg-[#F9F8F6] flex justify-between items-center px-6 py-4 max-w-2xl mx-auto z-40 border-b border-[#E5E3DF]">
        <button
          onClick={() => navigateTo({ name: 'explore' })}
          aria-label="Close"
          className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E5E3DF] bg-[#F9F8F6] text-[#1C1C1C] hover:bg-[#F2F1EE] active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#999999]">Reservation</span>
          <h1 className="font-serif italic font-bold text-[#1C1C1C] text-lg">Confirmed</h1>
        </div>
        <div className="w-9"></div>
      </header>
    );
  }

  // Standard Explore / Tab Header
  return (
    <header className="w-full top-0 sticky z-40 bg-[#F9F8F6] border-b border-[#E5E3DF]">
      <div className="flex justify-between items-center px-4 sm:px-6 py-3.5 w-full max-w-2xl mx-auto">
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E3DF] hover:border-[#1C1C1C] bg-[#FFFFFF] transition-colors active:scale-95 text-left"
          title="Change location in India"
        >
          <span className="material-symbols-outlined text-[#1C1C1C] text-[16px]">location_on</span>
          <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#1C1C1C] max-w-[110px] sm:max-w-[140px] truncate">
            {filters.selectedCity}
          </span>
          <span className="material-symbols-outlined text-[14px] text-[#7A7874]">expand_more</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="font-sans text-[8px] font-bold uppercase tracking-[0.25em] text-[#999999]">
            INDIA ATELIERS
          </span>
          <h1 className="font-sans text-lg sm:text-xl font-black tracking-tighter text-[#1C1C1C]">
            BARBERZ™
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          {userProfile.isLoggedIn === false ? (
            <button
              onClick={() => navigateTo({ name: 'auth', mode: 'select-role' })}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#F9F8F6] bg-[#1C1C1C] hover:opacity-90 px-3 py-1.5 transition-all active:scale-95 shadow-sm"
              title="Sign In / Register"
            >
              <span className="material-symbols-outlined text-[14px]">login</span>
              <span>Login</span>
            </button>
          ) : (
            <button
              onClick={() => navigateTo({ name: 'profile' })}
              className="flex items-center gap-1.5 border border-[#E5E3DF] hover:border-[#1C1C1C] bg-[#FFFFFF] px-2 py-1 transition-all active:scale-95"
              title="View Account Profile"
            >
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-5 h-5 object-cover grayscale-[20%]"
              />
              <span className="font-serif italic font-bold text-xs text-[#1C1C1C] max-w-[65px] truncate hidden sm:inline">
                {userProfile.name.split(' ')[0]}
              </span>
            </button>
          )}

          {isOwner ? (
            <button
              onClick={() =>
                navigateTo({
                  name: 'owner-dashboard',
                  salonId: userProfile.ownedSalonId || 'bombay-grooming-club',
                })
              }
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#F9F8F6] bg-[#1C1C1C] hover:opacity-90 px-2.5 py-1.5 transition-all active:scale-95 shadow-xs"
              title="Salon Owner Operations Dashboard"
            >
              <span className="material-symbols-outlined text-[14px]">storefront</span>
              <span className="hidden sm:inline">Owner Hub</span>
            </button>
          ) : (
            <button
              onClick={() =>
                navigateTo({
                  name: 'auth',
                  role: 'owner',
                  mode: 'register-salon',
                })
              }
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#1C1C1C] border border-[#E5E3DF] bg-[#F2F1EE] hover:bg-[#EAE8E3] px-2.5 py-1.5 transition-all active:scale-95"
              title="Register Your Salon or Sign In as Owner"
            >
              <span className="material-symbols-outlined text-[14px]">storefront</span>
              <span className="hidden sm:inline">For Owners</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
