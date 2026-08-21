import React from 'react';
import { useApp } from '../context/AppContext';

export const FiltersModal: React.FC = () => {
  const {
    isFilterModalOpen,
    setIsFilterModalOpen,
    filters,
    setFilterTag,
    setFilterCity,
    toggleFilterOpenNow,
    toggleFilterTopRated,
    resetFilters,
  } = useApp();

  if (!isFilterModalOpen) return null;

  const availableTags = ['Fades', 'Beards', 'Hot Towel', 'Styling', 'Scissor Cut', 'Line-up'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E3DF] p-6 shadow-2xl animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-baseline pb-3 border-b border-[#E5E3DF]">
          <div>
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874]">
              Directory Index
            </span>
            <h2 className="font-serif italic font-bold text-xl text-[#1C1C1C]">Refine Directory</h2>
          </div>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="w-8 h-8 flex items-center justify-center border border-[#E5E3DF] hover:border-[#1C1C1C] text-[#1C1C1C]"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <div className="space-y-5 py-4 max-h-[70vh] overflow-y-auto">
          {/* Quick Toggles */}
          <div>
            <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-2">
              Availability & Recognition
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={toggleFilterOpenNow}
                className={`py-2.5 px-3 text-[10px] font-bold uppercase tracking-wider border flex items-center justify-between transition-all ${
                  filters.onlyOpenNow
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#F9F8F6] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
                }`}
              >
                <span>Open Now</span>
                <span
                  className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: filters.onlyOpenNow ? "'FILL' 1" : "'FILL' 0" }}
                >
                  schedule
                </span>
              </button>

              <button
                onClick={toggleFilterTopRated}
                className={`py-2.5 px-3 text-[10px] font-bold uppercase tracking-wider border flex items-center justify-between transition-all ${
                  filters.onlyTopRated
                    ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                    : 'bg-[#F9F8F6] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
                }`}
              >
                <span>4.8+ Rated</span>
                <span
                  className="material-symbols-outlined text-sm"
                  style={{ fontVariationSettings: filters.onlyTopRated ? "'FILL' 1" : "'FILL' 0" }}
                >
                  star
                </span>
              </button>
            </div>
          </div>

          {/* Service Tags */}
          <div>
            <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-2">
              Specialization Disciplines
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableTags.map((tag) => {
                const active = filters.activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(tag)}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                      active
                        ? 'bg-[#1C1C1C] text-[#F9F8F6]'
                        : 'bg-[#F9F8F6] text-[#555555] border border-[#E5E3DF] hover:border-[#1C1C1C]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Indian Metro City Selector */}
          <div>
            <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-[#7A7874] block mb-2">
              Region & City (India)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                'Mumbai, India',
                'Bengaluru, India',
                'New Delhi, India',
                'Hyderabad, India',
                'Pune, India',
                'All India',
              ].map((city) => {
                const isSelected = filters.selectedCity === city;
                return (
                  <button
                    key={city}
                    onClick={() => setFilterCity(city)}
                    className={`py-2 px-2.5 text-[10px] font-bold uppercase tracking-wider border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                        : 'bg-[#F9F8F6] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
                    }`}
                  >
                    <span className="truncate">{city}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-xs">check</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-[#E5E3DF] flex gap-2">
          <button
            onClick={() => {
              resetFilters();
            }}
            className="w-1/3 py-2.5 border border-[#E5E3DF] text-[10px] font-bold uppercase tracking-wider text-[#7A7874] hover:text-[#1C1C1C] hover:border-[#1C1C1C] transition-all"
          >
            Reset
          </button>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="w-2/3 py-2.5 bg-[#1C1C1C] text-[#F9F8F6] text-[10px] font-bold uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
