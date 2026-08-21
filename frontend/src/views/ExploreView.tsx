import React from 'react';
import { useApp } from '../context/AppContext';
import { TopAppBar } from '../components/TopAppBar';
import { Salon } from '../types';

export const ExploreView: React.FC = () => {
  const {
    salons,
    filters,
    setFilterQuery,
    setFilterTag,
    toggleFilterOpenNow,
    toggleFilterTopRated,
    setIsFilterModalOpen,
    navigateTo,
  } = useApp();

  // Filter salons according to active query, tags & city
  const filteredSalons = salons.filter((salon) => {
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      const matchName = salon.name.toLowerCase().includes(q);
      const matchAddress = salon.address.toLowerCase().includes(q);
      const matchTag = salon.tags.some((t) => t.toLowerCase().includes(q));
      const matchService = salon.services.some((s) => s.name.toLowerCase().includes(q));
      const matchBarber = salon.barbers.some((b) => b.name.toLowerCase().includes(q));
      if (!matchName && !matchAddress && !matchTag && !matchService && !matchBarber) {
        return false;
      }
    }

    if (filters.selectedCity && filters.selectedCity !== 'All India' && !filters.query.trim()) {
      const cityKey = filters.selectedCity.split(',')[0].trim().toLowerCase();
      const matchCity =
        (salon.city && salon.city.toLowerCase().includes(cityKey)) ||
        salon.address.toLowerCase().includes(cityKey) ||
        salon.neighborhood.toLowerCase().includes(cityKey);
      if (!matchCity) {
        return false;
      }
    }

    if (filters.activeTag && !salon.tags.includes(filters.activeTag)) {
      return false;
    }

    if (filters.onlyOpenNow && !salon.isOpen) {
      return false;
    }

    if (filters.onlyTopRated && salon.rating < 4.8) {
      return false;
    }

    return true;
  });

  const featuredSalons = (filteredSalons.length > 0 ? filteredSalons : salons).slice(0, 4);

  return (
    <div className="w-full min-h-screen bg-[#F9F8F6] text-[#1C1C1C] pb-28">
      {/* Top App Bar */}
      <TopAppBar type="explore" />

      <main className="w-full max-w-2xl mx-auto px-4 space-y-7 mt-5">
        {/* Search & Filter */}
        <section>
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#7A7874] pointer-events-none text-[20px]">
              search
            </span>
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search by salon, barber, or service..."
              className="w-full bg-[#FFFFFF] rounded-none py-3.5 pl-12 pr-10 text-[#1C1C1C] border border-[#E5E3DF] focus:border-[#1C1C1C] placeholder:text-[#999999] font-sans text-sm outline-none transition-colors"
            />
            {filters.query && (
              <button
                onClick={() => setFilterQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7A7874] hover:text-[#1C1C1C]"
              >
                <span className="material-symbols-outlined text-[18px]">cancel</span>
              </button>
            )}
          </div>

          {/* Filter Chips Bar */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mt-3 pb-1 -mx-4 px-4">
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="px-4 py-2 bg-[#1C1C1C] text-[#F9F8F6] font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-transform flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[14px]">tune</span> Filters
            </button>

            <button
              onClick={toggleFilterOpenNow}
              className={`px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-all border ${
                filters.onlyOpenNow
                  ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                  : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
              }`}
            >
              Open Now
            </button>

            <button
              onClick={toggleFilterTopRated}
              className={`px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-all border ${
                filters.onlyTopRated
                  ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                  : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
              }`}
            >
              4.8+ Rated
            </button>

            <button
              onClick={() => setFilterTag(filters.activeTag === 'Fades' ? null : 'Fades')}
              className={`px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-all border ${
                filters.activeTag === 'Fades'
                  ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                  : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
              }`}
            >
              Fades
            </button>

            <button
              onClick={() => setFilterTag(filters.activeTag === 'Beards' ? null : 'Beards')}
              className={`px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-all border ${
                filters.activeTag === 'Beards'
                  ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                  : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
              }`}
            >
              Beards
            </button>

            <button
              onClick={() => setFilterTag(filters.activeTag === 'Hot Towel' ? null : 'Hot Towel')}
              className={`px-4 py-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap active:scale-95 transition-all border ${
                filters.activeTag === 'Hot Towel'
                  ? 'bg-[#1C1C1C] text-[#F9F8F6] border-[#1C1C1C]'
                  : 'bg-[#FFFFFF] text-[#1C1C1C] border-[#E5E3DF] hover:border-[#1C1C1C]'
              }`}
            >
              Hot Towel
            </button>
          </div>
        </section>

        {/* Featured Spots Carousel */}
        {!filters.query && (
          <section>
            <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
              <div>
                <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874] block">
                  Curated Roster
                </span>
                <h2 className="font-serif italic text-2xl font-bold text-[#1C1C1C]">
                  Featured Establishments
                </h2>
              </div>
              <button
                onClick={() => setFilterTag(null)}
                className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#1C1C1C] hover:opacity-60 underline decoration-1 underline-offset-4"
              >
                View all
              </button>
            </div>

            <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-3 -mx-4 px-4 snap-x">
              {featuredSalons.map((salon: Salon, idx: number) => (
                <div
                  key={salon.id}
                  onClick={() => navigateTo({ name: 'salon-detail', salonId: salon.id })}
                  className="min-w-[280px] w-[78vw] max-w-[320px] bg-[#FFFFFF] border border-[#E5E3DF] snap-center flex-shrink-0 cursor-pointer active:scale-[0.99] transition-all hover:border-[#1C1C1C]"
                >
                  <div className="h-44 w-full relative overflow-hidden bg-[#EAE8E3]">
                    <img
                      src={salon.heroImage}
                      alt={salon.name}
                      className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-300"
                    />
                    {/* Index Stamp */}
                    <div className="absolute top-3 left-3 bg-[#1C1C1C] text-[#F9F8F6] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider">
                      NO. 0{idx + 1}
                    </div>

                    {/* Star Rating Badge */}
                    <div className="absolute top-3 right-3 bg-[#F9F8F6]/95 backdrop-blur-xs border border-[#E5E3DF] text-[#1C1C1C] px-2 py-0.5 font-sans text-[10px] font-bold tracking-wider flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">star</span> {salon.rating}
                    </div>

                    {/* Wait Status Badge */}
                    <div className="absolute bottom-3 left-3 bg-[#F9F8F6]/95 backdrop-blur-xs border border-[#E5E3DF] px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C] flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          salon.waitStatus.minutes === 0
                            ? 'bg-[#1C1C1C]'
                            : salon.waitStatus.type === 'full'
                            ? 'bg-[#9E2A2B]'
                            : 'bg-[#1C1C1C] animate-ping'
                        }`}
                      />
                      {salon.waitStatus.label}
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-serif italic font-bold text-lg text-[#1C1C1C] mb-1">
                      {salon.name}
                    </h3>
                    <p className="text-[#7A7874] font-sans text-xs mb-3 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-[#1C1C1C]">
                        location_on
                      </span>{' '}
                      {salon.distance} • {salon.neighborhood}
                    </p>
                    <div className="flex gap-1.5 flex-wrap">
                      {salon.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="bg-[#F2F1EE] border border-[#E5E3DF] px-2 py-0.5 text-[9px] font-sans font-semibold uppercase tracking-wider text-[#555555]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Directory List */}
        <section>
          <div className="flex justify-between items-baseline mb-3 pb-2 border-b border-[#E5E3DF]">
            <div>
              <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#7A7874] block">
                Directory Index
              </span>
              <h2 className="font-serif italic text-2xl font-bold text-[#1C1C1C]">
                {filters.query || filters.activeTag ? 'Matching Studios' : 'All Salons & Ateliers'}
              </h2>
            </div>
            <span className="font-mono text-[10px] font-semibold text-[#7A7874] uppercase tracking-wider">
              {filteredSalons.length} listed
            </span>
          </div>

          {filteredSalons.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E5E3DF] p-8 text-center space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#999999]">search_off</span>
              <p className="font-serif italic text-lg font-bold text-[#1C1C1C]">No records found</p>
              <p className="font-sans text-xs text-[#7A7874] max-w-sm mx-auto">
                No salons matched your specified search query or active filter tags.
              </p>
              <button
                onClick={() => {
                  setFilterQuery('');
                  setFilterTag(null);
                }}
                className="mt-2 px-5 py-2 bg-[#1C1C1C] text-[#F9F8F6] font-sans text-[10px] font-bold uppercase tracking-[0.2em]"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSalons.map((salon) => (
                <div
                  key={salon.id}
                  onClick={() => navigateTo({ name: 'salon-detail', salonId: salon.id })}
                  className="bg-[#FFFFFF] border border-[#E5E3DF] p-4 flex gap-4 active:scale-[0.99] transition-all cursor-pointer hover:border-[#1C1C1C]"
                >
                  <div className="w-20 h-20 bg-[#EAE8E3] border border-[#E5E3DF] overflow-hidden flex-shrink-0 relative">
                    <img
                      src={salon.thumbnailImage}
                      alt={salon.name}
                      className="w-full h-full object-cover grayscale-[20%]"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start">
                      <h3 className="font-serif italic font-bold text-base text-[#1C1C1C] leading-snug">
                        {salon.name}
                      </h3>
                      <span className="flex items-center text-xs font-bold text-[#1C1C1C] font-mono">
                        ★ {salon.rating}
                      </span>
                    </div>

                    <p className="text-[#7A7874] font-sans text-xs mb-2 mt-0.5">
                      {salon.distance} • Closes {salon.openUntil}
                    </p>

                    {/* Wait Status Indicator */}
                    <div className="flex items-center gap-1.5 font-sans text-[10px] font-bold uppercase tracking-wider text-[#1C1C1C]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1C1C1C]" />
                      {salon.waitStatus.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
