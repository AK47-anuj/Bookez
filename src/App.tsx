/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ExploreView } from './views/ExploreView';
import { SalonDetailView } from './views/SalonDetailView';
import { SelectTimeView } from './views/SelectTimeView';
import { BookingConfirmedView } from './views/BookingConfirmedView';
import { BookingsView } from './views/BookingsView';
import { WaitlistView } from './views/WaitlistView';
import { ProfileView } from './views/ProfileView';
import { AuthView } from './views/AuthView';
import { OwnerDashboardView } from './views/OwnerDashboardView';
import { BottomNavBar } from './components/BottomNavBar';
import { FiltersModal } from './components/FiltersModal';
import { DirectionsModal } from './components/DirectionsModal';
import { CalendarExportModal } from './components/CalendarExportModal';
import { ManageBookingModal } from './components/ManageBookingModal';
import { PartnerDashboardModal } from './components/PartnerDashboardModal';

const AppContent: React.FC = () => {
  const { currentScreen, toastMessage } = useApp();

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1C1C1C] font-sans relative selection:bg-[#1C1C1C] selection:text-[#F9F8F6]">
      {/* Toast Feedback Notification Banner */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 shadow-2xl border border-[#E5E3DF] flex items-center gap-2 animate-in fade-in slide-in-from-top duration-200">
          <span className="material-symbols-outlined text-[14px]">info</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Screen Router */}
      {currentScreen.name === 'explore' && <ExploreView />}
      {currentScreen.name === 'salon-detail' && (
        <SalonDetailView salonId={currentScreen.salonId} />
      )}
      {currentScreen.name === 'select-time' && (
        <SelectTimeView
          salonId={currentScreen.salonId}
          serviceId={currentScreen.serviceId}
          barberId={currentScreen.barberId}
        />
      )}
      {currentScreen.name === 'booking-confirmed' && (
        <BookingConfirmedView bookingId={currentScreen.bookingId} />
      )}
      {currentScreen.name === 'bookings' && <BookingsView />}
      {currentScreen.name === 'waitlist' && <WaitlistView />}
      {currentScreen.name === 'profile' && <ProfileView />}
      {currentScreen.name === 'owner-dashboard' && (
        <OwnerDashboardView
          initialSalonId={currentScreen.salonId}
          initialTab={currentScreen.tab}
        />
      )}
      {currentScreen.name === 'auth' && (
        <AuthView
          initialRole={currentScreen.role}
          initialMode={currentScreen.mode}
          returnTo={currentScreen.returnTo}
        />
      )}

      {/* Bottom Navigation */}
      <BottomNavBar />

      {/* Interactive Global Modals */}
      <FiltersModal />
      <DirectionsModal />
      <CalendarExportModal />
      <ManageBookingModal />
      <PartnerDashboardModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
