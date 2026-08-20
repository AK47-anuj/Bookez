import React from 'react';
import { useApp } from '../context/AppContext';

export const CalendarExportModal: React.FC = () => {
  const { activeCalendarBooking, setActiveCalendarBooking, showToast } = useApp();

  if (!activeCalendarBooking) return null;

  const handleDownloadIcs = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Barberz//Appointment Booking//EN
BEGIN:VEVENT
SUMMARY:${activeCalendarBooking.service.name} at ${activeCalendarBooking.salonName}
DESCRIPTION:Appointment with ${activeCalendarBooking.barberName}\\nService: ${activeCalendarBooking.service.name}\\nReference: ${activeCalendarBooking.referenceCode}\\nAddress: ${activeCalendarBooking.salonAddress}
LOCATION:${activeCalendarBooking.salonAddress}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Barberz-${activeCalendarBooking.referenceCode}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Calendar invite (.ics) downloaded!');
    setActiveCalendarBooking(null);
  };

  const handleGoogleCalendar = () => {
    const title = encodeURIComponent(`${activeCalendarBooking.service.name} - ${activeCalendarBooking.salonName}`);
    const details = encodeURIComponent(
      `Appointment with ${activeCalendarBooking.barberName}\nService: ${activeCalendarBooking.service.name}\nReference: ${activeCalendarBooking.referenceCode}\nAddress: ${activeCalendarBooking.salonAddress}`
    );
    const location = encodeURIComponent(activeCalendarBooking.salonAddress);
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    window.open(url, '_blank');
    showToast('Opening Google Calendar...');
    setActiveCalendarBooking(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-2xl animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-baseline pb-3 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Synchronization
            </span>
            <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">Sync Calendar</h2>
          </div>
          <button
            onClick={() => setActiveCalendarBooking(null)}
            className="w-8 h-8 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <div className="py-4 space-y-3">
          <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-3">
            <span className="font-mono text-[9px] font-bold uppercase text-[#7A7874]">
              REF: {activeCalendarBooking.referenceCode}
            </span>
            <div className="font-serif italic font-bold text-sm text-[#1C1C1C] mt-0.5">
              {activeCalendarBooking.service.name}
            </div>
            <div className="font-sans text-xs text-[#555555] mt-1">
              {activeCalendarBooking.salonName} • {activeCalendarBooking.dateString} at{' '}
              {activeCalendarBooking.timeSlot}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              onClick={handleGoogleCalendar}
              className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                Google Calendar
              </span>
              <span className="material-symbols-outlined text-xs text-[#7A7874]">open_in_new</span>
            </button>

            <button
              onClick={handleDownloadIcs}
              className="w-full py-2.5 px-3 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1C1C1C] transition-all"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">download</span>
                Apple / Outlook (.ics export)
              </span>
              <span className="material-symbols-outlined text-xs text-[#7A7874]">download</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E3DF]">
          <button
            onClick={() => setActiveCalendarBooking(null)}
            className="w-full py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C] hover:border-[#1C1C1C] transition-all"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
