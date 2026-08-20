import React from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';

export const WaitlistView: React.FC = () => {
  const {
    activeWaitlist,
    leaveWaitlist,
    salons,
    joinWaitlist,
    setActiveDirectionsSalon,
    getSalonById,
    showToast,
  } = useApp();

  const activeSalon = activeWaitlist ? getSalonById(activeWaitlist.salonId) : null;

  return (
    <div className="w-full min-h-screen bg-[#F9F8F6] text-[#1C1C1C] pb-28">
      <TopAppBar type="explore" />

      <main className="w-full max-w-2xl mx-auto px-4 pt-4 space-y-5">
        <div className="pb-2 border-b border-[#E5E3DF]">
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
            Standby Management
          </span>
          <h1 className="font-serif italic font-bold text-2xl text-[#1C1C1C]">Live Virtual Queue</h1>
          <p className="text-xs text-[#555555] mt-0.5">
            Real-time queue verification and walk-in telemetry
          </p>
        </div>

        {/* Active Ticket Card */}
        {activeWaitlist ? (
          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-5 space-y-4 relative">
            <div className="flex justify-between items-start pb-3 border-b border-[#E5E3DF]">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#F9F8F6] bg-[#1C1C1C] px-2 py-0.5 inline-block mb-1.5">
                  ● Active Admission Pass
                </span>
                <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">
                  {activeWaitlist.salonName}
                </h2>
                <p className="font-sans text-xs text-[#555555]">{activeWaitlist.salonAddress}</p>
              </div>
              <div className="text-right">
                <span className="font-sans text-[9px] uppercase tracking-wider text-[#7A7874] block">Registered At</span>
                <span className="font-mono font-bold text-xs text-[#1C1C1C]">{activeWaitlist.joinedAt}</span>
              </div>
            </div>

            {/* Metric Box */}
            <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-4 flex items-center justify-around text-center">
              <div>
                <span className="font-sans text-[9px] font-bold text-[#7A7874] uppercase tracking-wider block">
                  Current Position
                </span>
                <span className="font-serif italic font-bold text-3xl text-[#1C1C1C]">
                  #{activeWaitlist.positionInQueue}
                </span>
                <span className="font-mono text-[9px] text-[#7A7874] block">
                  of {activeWaitlist.totalInQueue} active
                </span>
              </div>

              <div className="w-[1px] h-10 bg-[#E5E3DF]"></div>

              <div>
                <span className="font-sans text-[9px] font-bold text-[#7A7874] uppercase tracking-wider block">
                  Estimated Wait
                </span>
                <span className="font-mono font-bold text-3xl text-[#1C1C1C]">
                  {activeWaitlist.estimatedWaitMinutes} <span className="text-xs font-normal">MIN</span>
                </span>
                <span className="text-[9px] text-[#1C1C1C] font-bold uppercase tracking-wider block flex items-center justify-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1C1C1C] animate-pulse"></span>
                  Live Telemetry
                </span>
              </div>
            </div>

            {/* Service & Preferences */}
            <div className="p-3 border border-[#E5E3DF] space-y-1.5 text-xs text-[#555555] bg-[#FFFFFF]">
              <div className="flex justify-between">
                <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Requested Service:</span>
                <strong className="font-serif italic text-[#1C1C1C]">{activeWaitlist.serviceName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Artisan Preference:</span>
                <strong className="font-serif italic text-[#1C1C1C]">{activeWaitlist.barberPreference}</strong>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Party Size:</span>
                <strong className="font-mono font-bold text-[#1C1C1C]">{activeWaitlist.partySize} Person</strong>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  showToast("Atelier front desk notified: You have arrived!");
                }}
                className="w-full py-3 bg-[#1C1C1C] text-[#F9F8F6] font-bold text-xs uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                Confirm Physical Arrival
              </button>

              <div className="flex gap-2">
                {activeSalon && (
                  <button
                    onClick={() => setActiveDirectionsSalon(activeSalon)}
                    className="flex-1 py-2.5 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      directions
                    </span>
                    Directions
                  </button>
                )}

                <button
                  onClick={leaveWaitlist}
                  className="flex-1 py-2.5 bg-[#FFFFFF] border border-[#E5E3DF] hover:border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[14px]">cancel</span>
                  Leave Queue
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-8 text-center space-y-3">
            <span className="material-symbols-outlined text-3xl text-[#7A7874]">
              hourglass_top
            </span>
            <p className="font-serif italic font-bold text-base text-[#1C1C1C]">
              No Active Standby Passes
            </p>
            <p className="font-sans text-xs text-[#555555] max-w-sm mx-auto">
              Select an atelier below to register for real-time virtual walk-in admission.
            </p>
          </div>
        )}

        {/* Quick Join from Nearby Salons */}
        <section className="space-y-3 pt-2">
          <div className="flex justify-between items-baseline pb-1 border-b border-[#E5E3DF]">
            <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C]">
              Ateliers Accepting Walk-ins
            </h3>
            <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Live Status</span>
          </div>

          <div className="space-y-2">
            {salons.map((salon) => {
              const isCurrent = activeWaitlist?.salonId === salon.id;
              return (
                <div
                  key={salon.id}
                  className="bg-[#FFFFFF] border border-[#E5E3DF] p-3 flex items-center justify-between gap-3 hover:border-[#1C1C1C] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={salon.thumbnailImage}
                      alt={salon.name}
                      className="w-12 h-12 object-cover border border-[#E5E3DF] grayscale-[20%]"
                    />
                    <div>
                      <h4 className="font-serif italic font-bold text-sm text-[#1C1C1C]">{salon.name}</h4>
                      <p className="font-sans text-[10px] text-[#7A7874]">{salon.distance} • {salon.address}</p>
                      <div className="text-[10px] font-mono font-bold text-[#1C1C1C] flex items-center gap-1 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1C1C1C] animate-pulse"></span>
                        {salon.waitStatus.label}
                      </div>
                    </div>
                  </div>

                  <div>
                    {isCurrent ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#F9F8F6] bg-[#1C1C1C] px-2.5 py-1">
                        In Line
                      </span>
                    ) : (
                      <button
                        onClick={() => joinWaitlist(salon, salon.services[0])}
                        className="px-3 py-1.5 bg-[#FFFFFF] border border-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-[#F9F8F6] text-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider active:scale-95 transition-all"
                      >
                        Join Queue
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
