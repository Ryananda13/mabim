import React, { useMemo, useState } from 'react';
import { Facility, FacilityFilterType, Language } from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import { INITIAL_FACILITIES, MAP_BG_IMAGE } from '../data/ecosortData';

interface FacilityMapSectionProps {
  lang: Language;
  filter: FacilityFilterType;
  onFilterChange: (filter: FacilityFilterType) => void;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export const FacilityMapSection: React.FC<FacilityMapSectionProps> = ({
  lang,
  filter,
  onFilterChange,
}) => {
  const t = UI_COPY[lang].facilities;
  const [facilities, setFacilities] = useState<Facility[]>(INITIAL_FACILITIES);
  const [selectedId, setSelectedId] = useState<string>('fac-1');
  const [zoom, setZoom] = useState<number>(1);
  const [mapFailed, setMapFailed] = useState<boolean>(false);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const visibleFacilities = useMemo(() => {
    const filtered =
      filter === 'all' ? facilities : facilities.filter((f) => f.category === filter);
    return [...filtered].sort((a, b) => a.distanceKm - b.distanceKm);
  }, [facilities, filter]);

  const displayedCards = useMemo(() => {
    return visibleFacilities.slice(0, 3);
  }, [visibleFacilities]);

  const handleCheckGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(
        lang === 'id'
          ? 'Geolocation tidak didukung browser Anda. Menampilkan jarak default Jakarta Pusat.'
          : 'Geolocation is unsupported. Showing default Central Jakarta distances.'
      );
      return;
    }

    setGpsLoading(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setFacilities((prev) =>
          prev.map((f) => ({
            ...f,
            distanceKm: haversineKm(latitude, longitude, f.lat, f.lng),
          }))
        );
        setGpsLoading(false);
        setGpsStatus(
          lang === 'id'
            ? `Lokasi GPS aktif (${latitude.toFixed(3)}, ${longitude.toFixed(3)}). Jarak diperbarui.`
            : `GPS location active (${latitude.toFixed(3)}, ${longitude.toFixed(3)}). Distances updated.`
        );
      },
      () => {
        setGpsLoading(false);
        setGpsStatus(
          lang === 'id'
            ? 'Akses lokasi dibatasi. Menampilkan estimasi jarak area Jakarta Pusat.'
            : 'Location access restricted. Showing Central Jakarta baseline distances.'
        );
      },
      { timeout: 6000 }
    );
  };

  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)} meter`;
    }
    return `${km.toFixed(1)} km`;
  };

  const getCategoryStyle = (category: Facility['category']) => {
    if (category === 'Organik') {
      return {
        badge: 'bg-organic-base/20 border-organic-base/30 text-primary',
        dot: 'bg-primary shadow-[0_0_4px_#4be277]',
        pinBg: 'bg-primary text-surface-base shadow-[0_0_18px_rgba(75,226,119,0.65)]',
        hoverBorder: 'hover:border-primary/50',
        activeBorder: 'border-primary/60 shadow-[0_0_20px_rgba(75,226,119,0.16)]',
        titleHover: 'group-hover:text-primary',
        distIcon: 'text-primary',
      };
    }
    if (category === 'Anorganik') {
      return {
        badge: 'bg-inorganic-base/20 border-inorganic-base/30 text-inorganic-bright',
        dot: 'bg-inorganic-bright shadow-[0_0_4px_#fbbf24]',
        pinBg: 'bg-inorganic-bright text-surface-base shadow-[0_0_18px_rgba(251,191,36,0.65)]',
        hoverBorder: 'hover:border-inorganic-base/50',
        activeBorder: 'border-inorganic-base/60 shadow-[0_0_20px_rgba(245,158,11,0.16)]',
        titleHover: 'group-hover:text-inorganic-bright',
        distIcon: 'text-inorganic-bright',
      };
    }
    return {
      badge: 'bg-hazardous-base/20 border-hazardous-base/30 text-hazardous-bright',
      dot: 'bg-hazardous-bright shadow-[0_0_4px_#f87171]',
      pinBg: 'bg-hazardous-bright text-white shadow-[0_0_18px_rgba(248,113,113,0.65)]',
      hoverBorder: 'hover:border-hazardous-base/50',
      activeBorder: 'border-hazardous-base/60 shadow-[0_0_20px_rgba(239,68,68,0.16)]',
      titleHover: 'group-hover:text-hazardous-bright',
      distIcon: 'text-hazardous-bright',
    };
  };

  const selectedFacility =
    visibleFacilities.find((f) => f.id === selectedId) || visibleFacilities[0];

  return (
    <section
      id="fasilitas"
      className="w-full bg-surface-container-lowest/60 border-y border-border-glass py-16 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header with Filter Tools */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div>
            <span className="px-3 py-1 rounded-full bg-surface-container border border-border-glass text-primary text-[11px] uppercase font-bold inline-block">
              {t.badge}
            </span>
            <h2 className="font-display text-[28px] sm:text-[32px] text-text-primary font-bold tracking-[-0.02em] mt-1">
              {t.title}
            </h2>
            <p className="text-[15px] text-text-muted mt-1">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center bg-surface-container-low border border-border-subtle px-3.5 py-2 rounded-xl shadow-sm">
              <span className="material-symbols-outlined text-outline text-[18px] mr-2">tune</span>
              <select
                value={filter}
                onChange={(e) => onFilterChange(e.target.value as FacilityFilterType)}
                aria-label={t.filterAll}
                className="bg-transparent border-0 text-[12px] font-semibold text-text-primary focus:outline-none cursor-pointer"
              >
                <option className="bg-surface-container text-text-primary" value="all">
                  {t.filterAll}
                </option>
                <option className="bg-surface-container text-text-primary" value="Anorganik">
                  {t.filterAnorganik}
                </option>
                <option className="bg-surface-container text-text-primary" value="Organik">
                  {t.filterOrganik}
                </option>
                <option className="bg-surface-container text-text-primary" value="Limbah B3">
                  {t.filterB3}
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleCheckGps}
              disabled={gpsLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-surface-base text-[12px] font-bold shadow-[0_0_16px_rgba(75,226,119,0.3)] hover:bg-organic-bright transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">my_location</span>
              <span>{gpsLoading ? t.btnGpsLoading : t.btnGps}</span>
            </button>
          </div>
        </div>

        {gpsStatus && (
          <div className="mb-5 px-4 py-2.5 rounded-xl bg-surface-container border border-primary/30 text-[13px] text-text-secondary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">location_on</span>
              <span>{gpsStatus}</span>
            </div>
            <button
              type="button"
              onClick={() => setGpsStatus(null)}
              aria-label="Dismiss"
              className="text-text-muted hover:text-text-primary"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        )}

        {/* 2-Column Desktop Grid: Map & Facility Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Map Container */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative w-full h-[520px] rounded-2xl overflow-hidden shadow-xl border border-border-subtle bg-surface-container-lowest">
              {/* Map Surface */}
              <div
                className="w-full h-full relative transition-transform duration-300 ease-out"
                style={{ transform: `scale(${zoom})` }}
              >
                {!mapFailed ? (
                  <img
                    src={MAP_BG_IMAGE}
                    alt="Peta lokasi Bank Sampah dan Pusat Pengolahan Jakarta Pusat"
                    referrerPolicy="no-referrer"
                    onError={() => setMapFailed(true)}
                    className="w-full h-full object-cover brightness-75 contrast-125 saturate-50"
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 50%, #1c2432 0%, #0b0f17 100%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                      backgroundSize: '100% 100%, 44px 44px, 44px 44px',
                    }}
                  />
                )}

                <div className="absolute inset-0 bg-surface-base/30 pointer-events-none" />

                {/* Interactive Facility Pins */}
                {visibleFacilities.map((fac) => {
                  const style = getCategoryStyle(fac.category);
                  const isSelected = selectedFacility?.id === fac.id;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => setSelectedId(fac.id)}
                      style={{ left: `${fac.mapPinX}%`, top: `${fac.mapPinY}%` }}
                      aria-label={fac.name}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer ${
                        style.pinBg
                      } ${isSelected ? 'scale-110 ring-4 ring-white/30 z-20' : 'opacity-90 hover:scale-105'}`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {fac.category === 'Organik'
                          ? 'compost'
                          : fac.category === 'Limbah B3'
                          ? 'warning'
                          : 'recycling'}
                      </span>
                      <span className="whitespace-nowrap max-w-[110px] truncate">{fac.category}</span>
                    </button>
                  );
                })}

                {/* User GPS Pin */}
                {userCoords && (
                  <div
                    style={{ left: '50%', top: '52%' }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-6 h-6 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_16px_rgba(56,189,248,0.8)]"
                    title="Posisi Anda"
                  />
                )}
              </div>

              {/* Map Floating Badge Indicator */}
              <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md text-text-primary border border-border-subtle text-[12px] shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_#4be277]" />
                <span className="font-bold tabular-nums">
                  {visibleFacilities.length} {t.activePrefix}
                </span>
              </div>

              {/* Selected Pin Mini Info Overlay */}
              {selectedFacility && (
                <div className="absolute bottom-4 left-4 right-16 z-20 p-3.5 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md border border-border-subtle shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-text-primary truncate">
                      {selectedFacility.name}
                    </p>
                    <p className="text-[11px] text-text-muted truncate">
                      {(lang === 'id'
                        ? selectedFacility.acceptedItemsId
                        : selectedFacility.acceptedItemsEn
                      ).join(' · ')}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      selectedFacility.mapsQuery
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-bold text-primary hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{t.openMaps}</span>
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                  </a>
                </div>
              )}

              {/* Map Controls Overlay */}
              <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
                <button
                  type="button"
                  aria-label={lang === 'id' ? 'Perbesar peta' : 'Zoom in'}
                  onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                  className="w-10 h-10 rounded-xl bg-surface-container text-text-primary border border-border-subtle flex items-center justify-center shadow-lg hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                </button>
                <button
                  type="button"
                  aria-label={lang === 'id' ? 'Perkecil peta' : 'Zoom out'}
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                  className="w-10 h-10 rounded-xl bg-surface-container text-text-primary border border-border-subtle flex items-center justify-center shadow-lg hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">remove</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Facility Cards Stack */}
          <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
            {displayedCards.map((fac) => {
              const style = getCategoryStyle(fac.category);
              const isSelected = selectedFacility?.id === fac.id;
              return (
                <div
                  key={fac.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(fac.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(fac.id);
                    }
                  }}
                  className={`bg-surface-container-low border p-4 rounded-2xl shadow-sm transition-all flex flex-col gap-2.5 group cursor-pointer ${
                    isSelected
                      ? style.activeBorder
                      : `border-border-subtle ${style.hoverBorder}`
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${style.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      <span>{fac.category}</span>
                    </span>
                    <span className="text-[11px] text-text-muted font-bold flex items-center gap-1 tabular-nums">
                      <span className={`material-symbols-outlined text-[16px] ${style.distIcon}`}>
                        distance
                      </span>
                      <span>{formatDistance(fac.distanceKm)}</span>
                    </span>
                  </div>

                  <div>
                    <h3
                      className={`font-display text-[19px] text-text-primary font-bold transition-colors ${style.titleHover}`}
                    >
                      {fac.name}
                    </h3>
                    <p className="text-[13px] text-text-muted mt-0.5">{fac.address}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[13px] text-text-muted flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      <span>
                        {t.openPrefix} {fac.hours}
                      </span>
                    </span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        fac.mapsQuery
                      )}`}
                      onClick={(e) => e.stopPropagation()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] text-primary font-bold hover:underline whitespace-nowrap"
                    >
                      <span>{t.openMaps}</span>
                      <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
