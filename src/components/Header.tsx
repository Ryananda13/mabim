import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Language, SearchableWasteItem } from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import { WASTE_KNOWLEDGE_BASE } from '../data/ecosortData';

interface HeaderProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onSelectSearchItem: (item: SearchableWasteItem) => void;
  totalPoints: number;
  onOpenRewardsModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  activeSection,
  onNavigate,
  onSelectSearchItem,
  totalPoints,
  onOpenRewardsModal,
}) => {
  const t = UI_COPY[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return WASTE_KNOWLEDGE_BASE.slice(0, 5);
    return WASTE_KNOWLEDGE_BASE.filter(
      (item) =>
        item.nameId.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tipId.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const navLinks = [
    { id: 'beranda', label: t.nav.home },
    { id: 'ecolens', label: t.nav.scanner },
    { id: 'panduan', label: t.nav.guide },
    { id: 'kategori-sampah', label: t.nav.categories },
    { id: 'fasilitas', label: t.nav.facilities },
    { id: 'kontribusi', label: t.nav.contributions },
  ];

  const notifications =
    lang === 'id'
      ? [
          {
            id: 'n1',
            title: 'EcoDrop Point Mall Grand Buka',
            desc: 'Terima baterai & e-waste hingga pukul 21.00 WIB hari ini.',
            icon: 'battery_charging_full',
            tone: 'text-hazardous-bright',
          },
          {
            id: 'n2',
            title: 'Bonus +30 EcoPoints',
            desc: 'Pindai kemasan PET-1 di EcoLens AI dan catat ke riwayat Anda.',
            icon: 'toll',
            tone: 'text-secondary',
          },
          {
            id: 'n3',
            title: 'Tips Kompos Musim Hujan',
            desc: 'Tambahkan daun kering untuk menyeimbangkan kelembapan komposter.',
            icon: 'compost',
            tone: 'text-primary',
          },
        ]
      : [
          {
            id: 'n1',
            title: 'Mall Grand EcoDrop Point Open',
            desc: 'Accepting batteries & e-waste until 21:00 WIB today.',
            icon: 'battery_charging_full',
            tone: 'text-hazardous-bright',
          },
          {
            id: 'n2',
            title: 'Bonus +30 EcoPoints',
            desc: 'Scan a PET-1 bottle with EcoLens AI and log it to your impact ledger.',
            icon: 'toll',
            tone: 'text-secondary',
          },
          {
            id: 'n3',
            title: 'Rainy Season Compost Tip',
            desc: 'Add dry leaves to balance moisture inside your home composter.',
            icon: 'compost',
            tone: 'text-primary',
          },
        ];

  const getCategoryPillStyle = (category: string) => {
    if (category === 'Organik') return 'bg-organic-base/20 text-primary border-organic-base/30';
    if (category === 'Limbah B3') return 'bg-hazardous-base/20 text-hazardous-bright border-hazardous-base/30';
    return 'bg-inorganic-base/20 text-inorganic-bright border-inorganic-base/30';
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/85 backdrop-blur-xl border-b border-border-glass shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6 lg:gap-8 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2.5 group shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            <div className="w-10 h-10 rounded-xl bg-organic-base/20 border border-organic-base/40 flex items-center justify-center text-primary shadow-[0_0_15px_rgba(34,197,94,0.3)] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[24px]">eco</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-[20px] text-text-primary font-bold leading-tight tracking-tight whitespace-nowrap">
                EcoSort
              </span>
              <span className="text-[11px] text-primary uppercase tracking-widest font-semibold whitespace-nowrap">
                {t.brandSub}
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary Navigation">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-lg text-[14px] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-surface-container-high text-primary font-semibold border border-primary/20 shadow-[0_0_12px_rgba(34,197,94,0.15)]'
                      : 'text-text-muted font-semibold hover:text-text-primary hover:bg-surface-container border border-transparent'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Utilities */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Live Search Bar */}
          <div ref={searchRef} className="relative hidden md:block">
            <div className="flex items-center bg-surface-container-low px-3.5 py-1.5 rounded-xl border border-border-subtle focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
              <span className="material-symbols-outlined text-outline text-[20px] mr-1.5">search</span>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="bg-transparent border-0 text-text-primary placeholder:text-text-muted focus:outline-none text-[13px] w-40 lg:w-52"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-text-muted hover:text-text-primary ml-1"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            {isSearchOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-surface-container-low border border-border-subtle shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-2.5 border-b border-border-glass flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <span>{lang === 'id' ? 'Pencarian Panduan Sampah' : 'Waste Sorting Lookup'}</span>
                  <span className="text-primary tabular-nums">{searchResults.length} item</span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-border-glass">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-[13px] text-text-muted">{t.searchNoResults}</div>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectSearchItem(item);
                          setIsSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left p-3.5 hover:bg-surface-container transition-colors flex flex-col gap-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-text-primary">
                            {lang === 'id' ? item.nameId : item.nameEn}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${getCategoryPillStyle(
                              item.category
                            )}`}
                          >
                            {item.category}
                          </span>
                        </div>
                        <span className="text-[12px] text-text-muted">
                          {lang === 'id' ? item.tipId : item.tipEn}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Button */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              aria-label={lang === 'id' ? 'Notifikasi' : 'Notifications'}
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setHasUnreadNotif(false);
              }}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-text-muted hover:bg-surface-container hover:text-text-primary border border-border-glass transition-all relative cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              {hasUnreadNotif && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-inorganic-base ring-2 ring-surface" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-surface-container-low border border-border-subtle shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-border-glass flex items-center justify-between">
                  <span className="text-[13px] font-bold text-text-primary">
                    {lang === 'id' ? 'Pemberitahuan EcoSort' : 'EcoSort Updates'}
                  </span>
                  <span className="text-[11px] text-primary font-semibold">
                    {lang === 'id' ? 'Terbaru' : 'Recent'}
                  </span>
                </div>
                <div className="divide-y divide-border-glass">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3.5 flex items-start gap-3 hover:bg-surface-container/60 transition-colors">
                      <span className={`material-symbols-outlined text-[20px] mt-0.5 ${n.tone}`}>{n.icon}</span>
                      <div>
                        <p className="text-[13px] font-semibold text-text-primary">{n.title}</p>
                        <p className="text-[12px] text-text-muted mt-0.5">{n.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex items-center bg-surface-container-low p-1 rounded-xl border border-border-subtle">
            <button
              type="button"
              onClick={() => onToggleLang('id')}
              className={`px-2 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                lang === 'id'
                  ? 'font-bold bg-primary text-surface-base shadow-[0_0_10px_rgba(75,226,119,0.3)]'
                  : 'font-semibold text-text-muted hover:text-text-primary'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                lang === 'en'
                  ? 'font-bold bg-primary text-surface-base shadow-[0_0_10px_rgba(75,226,119,0.3)]'
                  : 'font-semibold text-text-muted hover:text-text-primary'
              }`}
            >
              EN
            </button>
          </div>

          {/* Buka Scanner CTA */}
          <button
            type="button"
            onClick={() => onNavigate('ecolens')}
            className="hidden sm:inline-flex items-center gap-1.5 bg-primary text-surface-base text-[14px] font-bold px-4 py-2 rounded-xl hover:bg-organic-bright transition-all shadow-[0_0_20px_rgba(75,226,119,0.35)] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
            <span>{t.openScanner}</span>
          </button>

          {/* Profile / EcoPoints Button */}
          <button
            type="button"
            onClick={onOpenRewardsModal}
            title={`${totalPoints.toLocaleString()} EcoPoints`}
            aria-label={lang === 'id' ? 'Profil & Tukar EcoPoints' : 'Profile & Redeem EcoPoints'}
            className="w-10 h-10 rounded-xl bg-surface-container-high border border-border-subtle flex items-center justify-center text-primary hover:border-primary/50 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">person</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Menu"
            className="xl:hidden w-10 h-10 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center text-text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-border-glass px-4 py-4 flex flex-col gap-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => {
                onNavigate(link.id);
                setIsMobileMenuOpen(false);
              }}
              className={`text-left px-4 py-2.5 rounded-xl text-[14px] font-semibold transition-colors ${
                activeSection === link.id
                  ? 'bg-surface-container-high text-primary border border-primary/20'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface-container'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
