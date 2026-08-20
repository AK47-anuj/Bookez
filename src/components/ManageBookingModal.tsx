import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const ManageBookingModal: React.FC = () => {
  const {
    activeManageBooking,
    setActiveManageBooking,
    cancelBooking,
    rescheduleBooking,
    setActiveDirectionsSalon,
    getSalonById,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'options' | 'reschedule' | 'cancel_confirm'>('options');
  const [newDate, setNewDate] = useState('Fri, Oct 27');
  const [newTime, setNewTime] = useState('11:15 AM');

  if (!activeManageBooking) return null;

  const salon = getSalonById(activeManageBooking.salonId);

  const availableDates = [
    { label: 'Thu, Oct 26', full: 'Thu, Oct 26' },
    { label: 'Fri, Oct 27', full: 'Fri, Oct 27' },
    { label: 'Sat, Oct 28', full: 'Sat, Oct 28' },
    { label: 'Tue, Oct 31', full: 'Tue, Oct 31' },
  ];

  const availableTimes = ['09:45 AM', '10:30 AM', '11:15 AM', '01:15 PM', '02:45 PM', '04:00 PM'];

  const handleRescheduleSubmit = () => {
    rescheduleBooking(activeManageBooking.id, newDate, newTime);
    setActiveManageBooking(null);
    setMode('options');
  };

  const handleCancelSubmit = () => {
    cancelBooking(activeManageBooking.id);
    setActiveManageBooking(null);
    setMode('options');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-2xl animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-baseline pb-3 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Reservation Operations
            </span>
            <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">
              {mode === 'options' && 'Modify Booking'}
              {mode === 'reschedule' && 'Reschedule Slot'}
              {mode === 'cancel_confirm' && 'Cancel Reservation?'}
            </h2>
          </div>
          <button
            onClick={() => {
              setActiveManageBooking(null);
              setMode('options');
            }}
            className="w-8 h-8 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        {/* Content Body */}
        {mode === 'options' && (
          <div className="py-4 space-y-4">
            <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-3 flex gap-3 items-center">
              <img
                src={activeManageBooking.salonImage}
                alt="Salon"
                className="w-13 h-13 object-cover border border-[#E5E3DF] grayscale-[20%]"
              />
              <div className="flex-1">
                <span className="font-mono text-[9px] font-bold text-[#7A7874] uppercase">
                  REF: {activeManageBooking.referenceCode}
                </span>
                <div className="font-serif italic font-bold text-sm text-[#1C1C1C]">
                  {activeManageBooking.service.name}
                </div>
                <div className="font-sans text-xs text-[#555555]">{activeManageBooking.salonName}</div>
                <div className="font-mono text-xs text-[#1C1C1C] font-bold mt-0.5">
                  {activeManageBooking.dateString} • {activeManageBooking.timeSlot}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => setMode('reschedule')}
                className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">update</span>
                  Reschedule Appointment
                </span>
                <span className="material-symbols-outlined text-sm text-[#7A7874]">chevron_right</span>
              </button>

              {salon && (
                <button
                  onClick={() => {
                    setActiveDirectionsSalon(salon);
                    setActiveManageBooking(null);
                  }}
                  className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">directions</span>
                    View Wayfinding & Maps
                  </span>
                  <span className="material-symbols-outlined text-sm text-[#7A7874]">chevron_right</span>
                </button>
              )}

              <button
                onClick={() => {
                  showToast('Contacting studio concierge...');
                }}
                className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  Direct Atelier Contact
                </span>
                <span className="material-symbols-outlined text-sm text-[#7A7874]">chevron_right</span>
              </button>

              <button
                onClick={() => setMode('cancel_confirm')}
                className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C] transition-all"
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">event_busy</span>
                  Cancel Reservation
                </span>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        )}

        {/* Reschedule View */}
        {mode === 'reschedule' && (
          <div className="py-4 space-y-4">
            <div>
              <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-2">
                Select Reschedule Date
              </label>
              <div className="grid grid-cols-2 gap-2">
                {availableDates.map((d) => (
                  <button
                    key={d.full}
                    onClick={() => setNewDate(d.full)}
                    className={`py-2 px-3 text-xs font-bold uppercase tracking-wider text-center border transition-all ${
                      newDate === d.full
                        ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                        : 'bg-[#F9F8F6] text-[#555555] border-[#E5E3DF] hover:border-[#1C1C1C]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-2">
                Select Available Slot
              </label>
              <div className="grid grid-cols-3 gap-2">
                {availableTimes.map((t) => (
                  <button
                    key={t}
                    onClick={() => setNewTime(t)}
                    className={`py-2 text-xs font-mono font-bold text-center border transition-all ${
                      newTime === t
                        ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                        : 'bg-[#F9F8F6] text-[#555555] border-[#E5E3DF] hover:border-[#1C1C1C]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E3DF] flex gap-2">
              <button
                onClick={() => setMode('options')}
                className="w-1/3 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:border-[#1C1C1C] hover:text-[#1C1C1C]"
              >
                Back
              </button>
              <button
                onClick={handleRescheduleSubmit}
                className="w-2/3 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        )}

        {/* Cancel Confirmation */}
        {mode === 'cancel_confirm' && (
          <div className="py-4 space-y-4">
            <p className="font-sans text-xs text-[#555555]">
              Are you sure you wish to release your reservation for{' '}
              <strong className="font-serif italic text-[#1C1C1C]">{activeManageBooking.service.name}</strong> on{' '}
              <strong className="font-mono font-bold text-[#1C1C1C]">{activeManageBooking.dateString}</strong>? This slot will be made available to other clients.
            </p>

            <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-3 text-[11px] text-[#7A7874]">
              Complimentary cancellation is supported per Archiv directory guidelines.
            </div>

            <div className="pt-3 border-t border-[#E5E3DF] flex gap-2">
              <button
                onClick={() => setMode('options')}
                className="w-1/2 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:border-[#1C1C1C] hover:text-[#1C1C1C]"
              >
                Retain Booking
              </button>
              <button
                onClick={handleCancelSubmit}
                className="w-1/2 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
