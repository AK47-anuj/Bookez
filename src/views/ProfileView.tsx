import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';

export const ProfileView: React.FC = () => {
  const {
    userProfile,
    updateUserProfile,
    unlockLifetimePass,
    favorites,
    salons,
    navigateTo,
    signOut,
    quickDemoLogin,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);

  const favoriteSalons = salons.filter((s) => favorites.includes(s.id));

  const handleSaveProfile = () => {
    updateUserProfile({ name, email, phone });
    setIsEditing(false);
  };

  const trialsRemaining = Math.max(0, userProfile.trialBookingsMax - userProfile.trialBookingsUsed);
  const isGuest = userProfile.isLoggedIn === false;
  const isOwner = userProfile.role === 'owner' || userProfile.role === 'partner';

  return (
    <div className="w-full min-h-screen bg-[#F9F8F6] text-[#1C1C1C] pb-28">
      <TopAppBar type="explore" />

      <main className="w-full max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {/* Guest Banner if not logged in */}
        {isGuest ? (
          <div className="bg-[#FFFFFF] border border-[#1C1C1C] p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center font-serif text-lg italic font-bold">
                BD
              </div>
              <div>
                <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
                  Directory Access
                </span>
                <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">
                  Sign In or Register
                </h2>
                <p className="font-sans text-xs text-[#555555]">
                  Select whether you are a customer looking for services or a salon owner managing your shop.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => navigateTo({ name: 'auth', role: 'customer', mode: 'signin' })}
                className="py-3 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">person</span>
                <span>Customer Login</span>
              </button>

              <button
                onClick={() =>
                  navigateTo({ name: 'auth', role: 'owner', mode: 'register-salon' })
                }
                className="py-3 bg-[#F9F8F6] border border-[#1C1C1C] text-[#1C1C1C] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-[#EAE8E3] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">storefront</span>
                <span>Salon Owner Portal</span>
              </button>
            </div>

            <div className="pt-3 border-t border-[#E5E3DF] flex items-center justify-between">
              <span className="text-[10px] font-sans text-[#7A7874]">1-Click Demo Testing:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => quickDemoLogin('customer')}
                  className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider border border-[#E5E3DF] hover:border-[#1C1C1C] bg-[#F9F8F6] text-[#1C1C1C]"
                >
                  Demo Customer
                </button>
                <button
                  onClick={() => quickDemoLogin('owner')}
                  className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider border border-[#1C1C1C] bg-[#1C1C1C] text-[#F9F8F6]"
                >
                  Demo Salon Owner
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* User / Owner Card */
          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-14 h-14 object-cover border border-[#E5E3DF] grayscale-[15%]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">
                    {isOwner ? 'Salon Owner Account' : 'Customer Patron'}
                  </span>
                  <span
                    className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 ${
                      isOwner
                        ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                        : 'bg-[#E5E3DF] text-[#1C1C1C]'
                    }`}
                  >
                    {isOwner ? 'Owner' : 'Customer'}
                  </span>
                </div>
                <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C] truncate">
                  {userProfile.name}
                </h2>
                <p className="font-mono text-xs text-[#555555] truncate">{userProfile.email}</p>
                <p className="font-mono text-xs text-[#7A7874]">{userProfile.phone} • {userProfile.city}</p>
              </div>
              <div className="flex flex-col gap-1.5 items-end">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-3 py-1.5 border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
                <button
                  onClick={signOut}
                  className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] hover:text-red-700 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>

            {/* Dedicated Owner Dashboard Action Button for Salon Owners */}
            {isOwner && (
              <div className="p-3.5 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-between">
                <div>
                  <span className="font-sans text-[8px] font-bold uppercase tracking-[0.25em] text-[#C5A880] block">
                    Active Salon Management
                  </span>
                  <h3 className="font-serif italic font-bold text-base text-[#F9F8F6]">
                    Launch Salon Owner Operations Hub
                  </h3>
                  <p className="font-sans text-[11px] text-[#A0A0A0]">
                    Manage waiting patrons queue, appointments, live telemetry & services menu.
                  </p>
                </div>
                <button
                  onClick={() =>
                    navigateTo({
                      name: 'owner-dashboard',
                      salonId: userProfile.ownedSalonId || 'bombay-grooming-club',
                    })
                  }
                  className="px-4 py-2 bg-[#F9F8F6] text-[#1C1C1C] font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-[#EAE8E3] transition-all whitespace-nowrap"
                >
                  Open Dashboard →
                </button>
              </div>
            )}

            {/* Edit Form */}
            {isEditing && (
              <div className="pt-4 border-t border-[#E5E3DF] space-y-3">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
                  />
                </div>
                <button
                  onClick={handleSaveProfile}
                  className="w-full py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] active:scale-95 transition-all"
                >
                  Save Profile Changes
                </button>
              </div>
            )}
          </div>
        )}

        {/* Account Switcher Bar */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-sans text-[#7A7874]">
            {userProfile.isLoggedIn !== false
              ? `Active: ${userProfile.name} (${userProfile.role})`
              : 'Browsing as Guest'}
          </span>
          <button
            onClick={() => navigateTo({ name: 'auth', mode: 'select-role' })}
            className="text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] hover:underline flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[14px]">swap_horiz</span>
            <span>Switch Role or Account</span>
          </button>
        </div>

        {/* Membership Pass Entitlement (for Customer) */}
        {!isOwner && (
          <section className="bg-[#FFFFFF] border border-[#1C1C1C] p-5 space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
                  Membership Tier
                </span>
                <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
                  {userProfile.hasPurchasedPass
                    ? 'Archival Lifetime Patron'
                    : 'Complimentary Trial Access'}
                </h3>
                <p className="font-sans text-xs text-[#555555]">
                  {userProfile.hasPurchasedPass
                    ? 'Perpetual unlimited bookings & queue priority unlocked'
                    : `${trialsRemaining} of ${userProfile.trialBookingsMax} complimentary passes remaining`}
                </p>
              </div>

              <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#1C1C1C] text-[#F9F8F6]">
                {userProfile.hasPurchasedPass ? 'Lifetime' : 'Trial'}
              </span>
            </div>

            {!userProfile.hasPurchasedPass ? (
              <div className="space-y-3 pt-1">
                {/* Progress bar */}
                <div className="w-full bg-[#EAE8E3] h-1.5 overflow-hidden">
                  <div
                    className="bg-[#1C1C1C] h-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        (userProfile.trialBookingsUsed / userProfile.trialBookingsMax) * 100
                      )}%`,
                    }}
                  ></div>
                </div>

                <p className="font-sans text-xs text-[#555555] leading-relaxed">
                  Enjoy your trial with zero transaction surcharge. Upgrade to Lifetime Patron pass for unlimited booking access.
                </p>

                <button
                  onClick={unlockLifetimePass}
                  className="w-full py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">credit_card</span>
                  Unlock Lifetime Pass — ₹499 One-Time
                </button>
              </div>
            ) : (
              <div className="p-3 bg-[#F9F8F6] border border-[#E5E3DF] text-xs text-[#1C1C1C] font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                All booking surcharges permanently waived across India.
              </div>
            )}
          </section>
        )}

        {/* Saved Favorites */}
        <section className="space-y-3">
          <div className="flex justify-between items-baseline pb-1 border-b border-[#E5E3DF]">
            <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
              Saved Salons & Ateliers ({favoriteSalons.length})
            </h3>
            <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Curated</span>
          </div>

          {favoriteSalons.length === 0 ? (
            <div className="bg-[#FFFFFF] p-5 text-center text-xs text-[#7A7874] border border-[#E5E3DF]">
              No saved establishments. Tap the bookmark on any salon to save it here.
            </div>
          ) : (
            <div className="space-y-2">
              {favoriteSalons.map((salon) => (
                <div
                  key={salon.id}
                  onClick={() => navigateTo({ name: 'salon-detail', salonId: salon.id })}
                  className="bg-[#FFFFFF] border border-[#E5E3DF] p-3 flex items-center justify-between cursor-pointer hover:border-[#1C1C1C] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={salon.thumbnailImage}
                      alt={salon.name}
                      className="w-12 h-12 object-cover border border-[#E5E3DF] grayscale-[20%]"
                    />
                    <div>
                      <h4 className="font-serif italic font-bold text-sm text-[#1C1C1C]">{salon.name}</h4>
                      <p className="font-sans text-[10px] text-[#7A7874]">
                        {salon.city} • {salon.distance} • {salon.neighborhood}
                      </p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[#1C1C1C] text-[18px]">
                    chevron_right
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Register a New Salon Callout */}
        <section className="bg-[#FFFFFF] border border-[#1C1C1C] p-5 space-y-3 shadow-xs">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="font-sans text-[8px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
                Salon Partner Network
              </span>
              <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
                Own a Barbershop or Salon in India?
              </h3>
              <p className="font-sans text-xs text-[#555555] leading-relaxed">
                Register your salon atelier, list your grooming services, and manage your live waiting customer queue effortlessly.
              </p>
            </div>
            <div className="w-10 h-10 bg-[#1C1C1C] text-[#F9F8F6] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-lg">content_cut</span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
              onClick={() =>
                navigateTo({ name: 'auth', role: 'owner', mode: 'register-salon' })
              }
              className="py-2.5 px-4 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[14px]">add_business</span>
              <span>Register New Salon & Services</span>
            </button>

            <button
              onClick={() =>
                navigateTo({ name: 'auth', role: 'owner', mode: 'signin' })
              }
              className="py-2.5 px-3 border border-[#1C1C1C] text-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider hover:bg-[#F9F8F6] transition-all"
            >
              Owner Sign In
            </button>
          </div>
        </section>

        {/* System Preferences */}
        <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-5 space-y-4">
          <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
            Alerts & Notification Preferences
          </h3>

          <div className="flex justify-between items-center text-xs">
            <div>
              <span className="font-serif italic font-bold text-[#1C1C1C] block">
                Appointment Reminders
              </span>
              <span className="font-sans text-[#7A7874] text-[11px]">
                Push notifications 2 hours prior to reservation
              </span>
            </div>
            <input
              type="checkbox"
              checked={userProfile.notificationsEnabled}
              onChange={(e) => updateUserProfile({ notificationsEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#1C1C1C] cursor-pointer"
            />
          </div>

          <div className="flex justify-between items-center text-xs pt-3 border-t border-[#E5E3DF]">
            <div>
              <span className="font-serif italic font-bold text-[#1C1C1C] block">
                SMS Waitlist Alerts
              </span>
              <span className="font-sans text-[#7A7874] text-[11px]">
                Direct SMS notification when chair is prepared
              </span>
            </div>
            <input
              type="checkbox"
              checked={userProfile.smsReminders}
              onChange={(e) => updateUserProfile({ smsReminders: e.target.checked })}
              className="w-4 h-4 accent-[#1C1C1C] cursor-pointer"
            />
          </div>
        </section>
      </main>
    </div>
  );
};
