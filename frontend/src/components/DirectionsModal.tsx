import React from 'react';
import { useApp } from '../context/AppContext';

export const DirectionsModal: React.FC = () => {
  const { activeDirectionsSalon, setActiveDirectionsSalon, showToast } = useApp();

  if (!activeDirectionsSalon) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-2xl animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-baseline pb-3 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Location & Wayfinding
            </span>
            <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">Atelier Directions</h2>
          </div>
          <button
            onClick={() => setActiveDirectionsSalon(null)}
            className="w-8 h-8 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <div className="py-4 space-y-4">
          <div className="border border-[#E5E3DF] h-44 relative overflow-hidden grayscale-[20%]">
            <img
              src={activeDirectionsSalon.mapImage}
              alt="Map view"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 bg-[#1C1C1C] text-[#F9F8F6] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F9F8F6] animate-pulse"></span>
              {activeDirectionsSalon.distance} away
            </div>
          </div>

          <div>
            <span className="font-sans text-[9px] uppercase font-bold tracking-wider text-[#7A7874]">Destination Atelier</span>
            <h3 className="font-serif italic font-bold text-base text-[#1C1C1C]">
              {activeDirectionsSalon.name}
            </h3>
            <p className="font-sans text-xs text-[#555555] flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              {activeDirectionsSalon.address}
            </p>
          </div>

          <div className="bg-[#F9F8F6] border border-[#E5E3DF] p-3 space-y-1.5 text-xs text-[#555555]">
            <div className="flex items-center justify-between font-semibold text-[#1C1C1C]">
              <span className="font-sans text-[10px] uppercase tracking-wider text-[#7A7874]">Estimated Travel</span>
              <span className="font-mono text-xs font-bold">~4 min drive / 11 min walk</span>
            </div>
            <p className="font-sans text-[11px] text-[#7A7874]">
              Dedicated street parking and complimentary beverage service available upon physical arrival.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E3DF]">
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(
              activeDirectionsSalon.name + ' ' + activeDirectionsSalon.address
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              showToast('Opening external navigation...');
              setActiveDirectionsSalon(null);
            }}
            className="w-full py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-center font-bold text-[10px] uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">directions</span>
            Open in Navigation Maps
          </a>
        </div>
      </div>
    </div>
  );
};
