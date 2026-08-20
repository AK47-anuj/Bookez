import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';
import { Service } from '../types';

interface SalonDetailViewProps {
  salonId: string;
}

export const SalonDetailView: React.FC<SalonDetailViewProps> = ({ salonId }) => {
  const {
    getSalonById,
    navigateTo,
    joinWaitlist,
    setActiveDirectionsSalon,
  } = useApp();

  const salon = getSalonById(salonId);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    salon?.services[0]?.id || ''
  );
  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    salon?.barbers[0]?.id || ''
  );

  if (!salon) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] p-8 text-center text-[#1C1C1C]">
        <p className="font-serif italic text-base">Establishment record not located in directory.</p>
        <button
          onClick={() => navigateTo({ name: 'explore' })}
          className="mt-4 px-5 py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em]"
        >
          Return to Directory
        </button>
      </div>
    );
  }

  const activeService: Service =
    salon.services.find((s) => s.id === selectedServiceId) || salon.services[0];

  const handleBookNow = () => {
    navigateTo({
      name: 'select-time',
      salonId: salon.id,
      serviceId: activeService.id,
      barberId: selectedBarberId,
    });
  };

  const handleJoinWaitlist = () => {
    joinWaitlist(salon, activeService, 1, selectedBarberId);
  };

  return (
    <div className="bg-[#F9F8F6] text-[#1C1C1C] min-h-screen flex flex-col pb-36">
      {/* Top Navigation */}
      <TopAppBar type="detail" salonId={salon.id} />

      <main className="flex-grow w-full max-w-2xl mx-auto flex flex-col gap-7 px-4 pt-4 pb-24">
        {/* Hero Section */}
        <section className="flex flex-col items-center w-full gap-4">
          <div className="relative w-full aspect-[16/10] max-w-lg mx-auto border border-[#E5E3DF] bg-[#EAE8E3] overflow-hidden">
            <img
              src={salon.heroImage}
              alt={salon.name}
              className="w-full h-full object-cover grayscale-[15%]"
            />

            {/* Live Wait Status Badge */}
            <div className="absolute bottom-3 right-3 bg-[#1C1C1C] text-[#F9F8F6] flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F9F8F6] animate-ping" />
              <span>{salon.waitStatus.label}</span>
            </div>

            <div className="absolute top-3 left-3 bg-[#F9F8F6]/95 backdrop-blur-xs border border-[#E5E3DF] text-[#1C1C1C] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider">
              STUDIO REF. {salon.id.slice(0, 6).toUpperCase()}
            </div>
          </div>

          <div className="text-center mt-1 space-y-1">
            <h1 className="font-serif italic text-3xl font-bold text-[#1C1C1C]">
              {salon.name}
            </h1>
            <button
              onClick={() => setActiveDirectionsSalon(salon)}
              className="font-sans text-[#555555] flex items-center justify-center gap-1.5 text-xs hover:text-[#1C1C1C] transition-colors"
            >
              <span className="material-symbols-outlined text-[15px] text-[#1C1C1C]">
                location_on
              </span>
              <span>{salon.address}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] underline ml-1">
                (Map)
              </span>
            </button>
          </div>
        </section>

        {/* Monograph / The Vibe Description */}
        <section className="bg-[#FFFFFF] border border-[#E5E3DF] p-6">
          <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#E5E3DF]">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Studio Monograph
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#1C1C1C]">
              ★ {salon.rating} / 5.0
            </span>
          </div>
          <p className="font-sans text-[#555555] leading-relaxed text-sm">
            {salon.vibeDescription}
          </p>
        </section>

        {/* Barbers / Stylists on duty */}
        {salon.barbers && salon.barbers.length > 0 && (
          <section>
            <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
              <h2 className="font-serif italic text-xl font-bold text-[#1C1C1C]">
                Artisans on Duty
              </h2>
              <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Select Stylist</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {salon.barbers.map((barber) => {
                const isSelected = selectedBarberId === barber.id;
                return (
                  <div
                    key={barber.id}
                    onClick={() => setSelectedBarberId(barber.id)}
                    className={`p-3 border cursor-pointer transition-all flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#1C1C1C] shadow-xs ring-1 ring-[#1C1C1C]'
                        : 'bg-[#FFFFFF] border-[#E5E3DF] hover:border-[#1C1C1C]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={barber.avatar}
                        alt={barber.name}
                        className="w-10 h-10 object-cover border border-[#E5E3DF] grayscale-[20%]"
                      />
                      <div className="min-w-0">
                        <div className="font-serif italic font-bold text-xs text-[#1C1C1C] truncate">
                          {barber.name}
                        </div>
                        <div className="text-[10px] font-sans text-[#7A7874] truncate">{barber.title}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono font-semibold pt-1 border-t border-[#E5E3DF]/50 text-[#1C1C1C]">
                      <span>Rating</span>
                      <span>★ {barber.rating}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Service Menu */}
        <section className="flex flex-col gap-3">
          <div className="flex justify-between items-baseline mb-1 pb-2 border-b border-[#E5E3DF]">
            <h2 className="font-serif italic text-xl font-bold text-[#1C1C1C]">Service Menu</h2>
            <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Select to Reserve</span>
          </div>

          {salon.services.map((service) => {
            const isSelected = selectedServiceId === service.id;
            return (
              <div
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`p-4 border flex justify-between items-center cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#FFFFFF] border-[#1C1C1C] ring-1 ring-[#1C1C1C]'
                    : 'bg-[#FFFFFF] border-[#E5E3DF] hover:border-[#1C1C1C]'
                }`}
              >
                <div className="flex flex-col gap-1 pr-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif italic font-bold text-[#1C1C1C] text-base">
                      {service.name}
                    </h3>
                    {isSelected && (
                      <span className="font-sans text-[9px] font-bold uppercase tracking-widest bg-[#1C1C1C] text-[#F9F8F6] px-1.5 py-0.5">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-xs text-[#555555]">{service.description}</p>
                  <span className="font-mono text-[10px] text-[#7A7874] mt-0.5">
                    {service.duration} MIN SESSION
                  </span>
                </div>
                <div className="font-mono font-bold text-lg text-[#1C1C1C] flex-shrink-0">
                  ₹{service.price}
                </div>
              </div>
            );
          })}
        </section>

        {/* Walk-in Waitlist Option */}
        <section className="bg-[#F2F1EE] border border-[#E5E3DF] p-4 flex justify-between items-center">
          <div>
            <div className="font-serif italic font-bold text-sm text-[#1C1C1C]">Walk-in Registration</div>
            <div className="font-sans text-xs text-[#555555]">
              Estimated standby time: {salon.waitStatus.minutes > 0 ? `${salon.waitStatus.minutes} mins` : 'Immediate'}.
            </div>
          </div>
          <button
            onClick={handleJoinWaitlist}
            className="px-4 py-2 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] active:scale-95 transition-all whitespace-nowrap"
          >
            Join Queue
          </button>
        </section>
      </main>

      {/* Fixed Bottom Booking Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-[#F9F8F6]/95 backdrop-blur-md pt-3 pb-6 px-6 border-t border-[#E5E3DF] z-40 max-w-2xl mx-auto right-0">
        <div className="flex gap-4 items-center justify-between">
          <div className="flex flex-col">
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A7874]">Earliest Slot</span>
            <span className="font-serif italic font-bold text-[#1C1C1C] text-base">
              Today at 2:30 PM
            </span>
          </div>
          <button
            onClick={handleBookNow}
            className="bg-[#1C1C1C] text-[#F9F8F6] font-sans font-bold uppercase tracking-[0.2em] text-xs py-3 px-8 hover:opacity-90 active:scale-95 transition-all text-center"
          >
            Book Appointment
          </button>
        </div>
      </div>
    </div>
  );
};
