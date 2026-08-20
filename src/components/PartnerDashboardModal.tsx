import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const PartnerDashboardModal: React.FC = () => {
  const { isPartnerModalOpen, setIsPartnerModalOpen, salons, updateSalonWaitStatus, bookings } =
    useApp();

  const [selectedSalonId, setSelectedSalonId] = useState(salons[0]?.id || 'oak-and-anchor');
  const [waitMinutes, setWaitMinutes] = useState(15);
  const [waitType, setWaitType] = useState<'live' | 'no-wait' | 'full' | 'moderate'>('live');

  if (!isPartnerModalOpen) return null;

  const currentSalon = salons.find((s) => s.id === selectedSalonId) || salons[0];
  const salonBookings = bookings.filter((b) => b.salonId === selectedSalonId);

  const handleApplyWaitStatus = () => {
    updateSalonWaitStatus(selectedSalonId, waitMinutes, waitType);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-lg bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-2xl animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-baseline pb-3 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Studio Operations
            </span>
            <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">Partner Atelier Portal</h2>
          </div>
          <button
            onClick={() => setIsPartnerModalOpen(false)}
            className="w-8 h-8 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <div className="py-4 space-y-4 max-h-[72vh] overflow-y-auto pr-1">
          {/* Select Salon to Manage */}
          <div>
            <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-1">
              Active Atelier Location
            </label>
            <select
              value={selectedSalonId}
              onChange={(e) => {
                setSelectedSalonId(e.target.value);
                const s = salons.find((item) => item.id === e.target.value);
                if (s) {
                  setWaitMinutes(s.waitStatus.minutes);
                  setWaitType(s.waitStatus.type);
                }
              }}
              className="w-full bg-[#F9F8F6] text-xs font-semibold text-[#1C1C1C] py-2 px-3 border border-[#E5E3DF] focus:border-[#1C1C1C] outline-none"
            >
              {salons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.address}
                </option>
              ))}
            </select>
          </div>

          {/* Current Live Wait Badge & Controls */}
          <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-serif italic font-bold text-xs text-[#1C1C1C]">
                Patron-Visible Queue Telemetry
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#7A7874]">
                Updated {currentSalon.waitStatus.updatedAt}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setWaitType('no-wait');
                  setWaitMinutes(0);
                }}
                className={`py-2 px-1 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'no-wait' || waitMinutes === 0
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#FFFFFF] text-[#555555] border-[#E5E3DF]'
                }`}
              >
                No Wait (0m)
              </button>

              <button
                type="button"
                onClick={() => {
                  setWaitType('live');
                  setWaitMinutes(10);
                }}
                className={`py-2 px-1 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'live' && waitMinutes > 0
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#FFFFFF] text-[#555555] border-[#E5E3DF]'
                }`}
              >
                Live Queue ({waitMinutes > 0 ? waitMinutes : 10}m)
              </button>

              <button
                type="button"
                onClick={() => {
                  setWaitType('full');
                  setWaitMinutes(45);
                }}
                className={`py-2 px-1 text-[10px] font-bold uppercase tracking-wider text-center border transition-all ${
                  waitType === 'full'
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#FFFFFF] text-[#555555] border-[#E5E3DF]'
                }`}
              >
                Capacity Full
              </button>
            </div>

            {waitType === 'live' && (
              <div className="pt-2">
                <div className="flex justify-between text-xs text-[#555555] mb-1">
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Estimated Wait Duration:</span>
                  <span className="font-mono font-bold text-[#1C1C1C]">{waitMinutes} minutes</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  step="5"
                  value={waitMinutes}
                  onChange={(e) => setWaitMinutes(Number(e.target.value))}
                  className="w-full accent-[#1C1C1C]"
                />
              </div>
            )}

            <button
              onClick={handleApplyWaitStatus}
              className="w-full py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all"
            >
              Broadcast Queue Status
            </button>
          </div>

          {/* Today's Salon Appointments */}
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <h3 className="font-serif italic font-bold text-sm text-[#1C1C1C]">
                Active Reservations Today ({salonBookings.length})
              </h3>
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#7A7874]">Live Roster</span>
            </div>

            {salonBookings.length === 0 ? (
              <div className="bg-[#F9F8F6] p-4 text-center text-xs text-[#7A7874] border border-[#E5E3DF]">
                No reserved appointments today. Walk-ins open.
              </div>
            ) : (
              <div className="space-y-1.5">
                {salonBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#FFFFFF] p-2.5 border border-[#E5E3DF] flex justify-between items-center text-xs"
                  >
                    <div>
                      <div className="font-serif italic font-bold text-[#1C1C1C]">{b.service.name}</div>
                      <div className="font-sans text-[10px] text-[#7A7874]">
                        Artisan: {b.barberName} • Ref: {b.referenceCode}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-xs text-[#1C1C1C] block">{b.timeSlot}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#F2F1EE] text-[#555555]">
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E3DF]">
          <button
            onClick={() => setIsPartnerModalOpen(false)}
            className="w-full py-2 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:border-[#1C1C1C] hover:text-[#1C1C1C] transition-all"
          >
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
