import { useEffect, useMemo, useState } from 'react';
import {
  FacilityFilterType,
  Language,
  ScanResult,
  SearchableWasteItem,
  VoucherItem,
  WasteCategory,
  WasteContribution,
} from './types/ecosort';
import { INITIAL_CONTRIBUTIONS } from './data/ecosortData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EcoLensScanner } from './components/EcoLensScanner';
import { SortingGuideSection } from './components/SortingGuideSection';
import { WasteCategoriesSection } from './components/WasteCategoriesSection';
import { FacilityMapSection } from './components/FacilityMapSection';
import { ContributionDashboard } from './components/ContributionDashboard';
import { Footer } from './components/Footer';

const STORAGE_KEY_ITEMS = 'ecosort_contributions_v1';
const STORAGE_KEY_BASELINE = 'ecosort_baseline_active_v1';
const STORAGE_KEY_REDEEMED = 'ecosort_redeemed_pts_v1';

// Historical prior-week totals so initial 4 rows + baseline = 42.8 kg, 1,280 Pts, 35.6 kg CO2e
const BASELINE_WEIGHT_KG = 33.7;
const BASELINE_POINTS = 1085;
const BASELINE_CO2_KG = 28.7;

export default function App() {
  const [lang, setLang] = useState<Language>('id');
  const [activeSection, setActiveSection] = useState<string>('beranda');
  const [facilityFilter, setFacilityFilter] = useState<FacilityFilterType>('all');
  const [externalScanResult, setExternalScanResult] = useState<ScanResult | null>(null);
  const [isRewardsModalOpen, setIsRewardsModalOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [contributions, setContributions] = useState<WasteContribution[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ITEMS);
      if (saved) return JSON.parse(saved) as WasteContribution[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_CONTRIBUTIONS;
  });

  const [hasBaseline, setHasBaseline] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BASELINE);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [redeemedPoints, setRedeemedPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REDEEMED);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(contributions));
      localStorage.setItem(STORAGE_KEY_BASELINE, String(hasBaseline));
      localStorage.setItem(STORAGE_KEY_REDEEMED, String(redeemedPoints));
    } catch {
      // ignore storage errors
    }
  }, [contributions, hasBaseline, redeemedPoints]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // IntersectionObserver for active nav highlight
  useEffect(() => {
    const sectionIds = [
      'beranda',
      'ecolens',
      'panduan',
      'kategori-sampah',
      'fasilitas',
      'kontribusi',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const navigateTo = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const { totalWeightKg, totalPoints, totalCo2Kg } = useMemo(() => {
    const itemWeight = contributions.reduce((sum, c) => sum + c.weightKg, 0);
    const itemPoints = contributions.reduce((sum, c) => sum + c.points, 0);
    const itemCo2 = contributions.reduce((sum, c) => sum + c.co2Kg, 0);

    const w = (hasBaseline ? BASELINE_WEIGHT_KG : 0) + itemWeight;
    const pts = Math.max(0, (hasBaseline ? BASELINE_POINTS : 0) + itemPoints - redeemedPoints);
    const co2 = (hasBaseline ? BASELINE_CO2_KG : 0) + itemCo2;

    return {
      totalWeightKg: Math.round(w * 10) / 10,
      totalPoints: pts,
      totalCo2Kg: Math.round(co2 * 10) / 10,
    };
  }, [contributions, hasBaseline, redeemedPoints]);

  const handleAddContribution = (entry: {
    category: WasteCategory;
    itemName: string;
    weightKg: number;
    pointsOverride?: number;
    co2Override?: number;
  }) => {
    const multiplier =
      entry.category === 'Limbah B3' ? 40 : entry.category === 'Organik' ? 15 : 25;
    const points =
      entry.pointsOverride ?? Math.max(5, Math.round(entry.weightKg * multiplier));
    const co2Factor =
      entry.category === 'Limbah B3' ? 1.8 : entry.category === 'Organik' ? 0.45 : 0.85;
    const co2Kg = entry.co2Override ?? Math.round(entry.weightKg * co2Factor * 10) / 10;

    const newEntry: WasteContribution = {
      id: `c-${Date.now()}`,
      dateLabel: lang === 'id' ? 'Baru saja' : 'Just now',
      category: entry.category,
      itemName: entry.itemName,
      weightKg: entry.weightKg,
      points,
      co2Kg,
      createdAt: Date.now(),
    };

    setContributions((prev) => [newEntry, ...prev]);
    showToast(
      lang === 'id'
        ? `Tercatat: ${entry.itemName} (+${points} EcoPoints)`
        : `Logged: ${entry.itemName} (+${points} EcoPoints)`
    );
  };

  const handleLogFromScanner = (result: ScanResult) => {
    handleAddContribution({
      category: result.category,
      itemName: result.itemName,
      weightKg: result.estimatedWeightKg || 1.0,
      pointsOverride: result.pointsReward,
      co2Override: result.co2SavedKg,
    });
  };

  const handleFindDropPoint = (category: WasteCategory) => {
    if (category === 'Organik' || category === 'Anorganik' || category === 'Limbah B3') {
      setFacilityFilter(category);
    } else {
      setFacilityFilter('all');
    }
    navigateTo('fasilitas');
  };

  const handleSelectSearchItem = (item: SearchableWasteItem) => {
    setExternalScanResult(lang === 'id' ? item.sampleResultId : item.sampleResultEn);
    navigateTo('ecolens');
  };

  const handleClearHistory = () => {
    setContributions([]);
    setHasBaseline(false);
    setRedeemedPoints(0);
  };

  const handleRestoreSample = () => {
    setContributions(INITIAL_CONTRIBUTIONS);
    setHasBaseline(true);
    setRedeemedPoints(0);
  };

  const handleRedeemVoucher = (voucher: VoucherItem) => {
    if (totalPoints < voucher.pointsCost) return false;
    setRedeemedPoints((prev) => prev + voucher.pointsCost);
    return true;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        lang={lang}
        onToggleLang={setLang}
        activeSection={activeSection}
        onNavigate={navigateTo}
        onSelectSearchItem={handleSelectSearchItem}
        totalPoints={totalPoints}
        onOpenRewardsModal={() => setIsRewardsModalOpen(true)}
      />

      <main className="w-full pt-20 bg-surface-base flex-grow flex flex-col">
        <HeroSection
          lang={lang}
          onStartScan={() => navigateTo('ecolens')}
          onViewGuide={() => navigateTo('panduan')}
        />

        <EcoLensScanner
          lang={lang}
          externalResult={externalScanResult}
          onLogToContribution={handleLogFromScanner}
          onFindDropPoint={handleFindDropPoint}
        />

        <SortingGuideSection lang={lang} />

        <WasteCategoriesSection lang={lang} />

        <FacilityMapSection
          lang={lang}
          filter={facilityFilter}
          onFilterChange={setFacilityFilter}
        />

        <ContributionDashboard
          lang={lang}
          contributions={contributions}
          totalWeightKg={totalWeightKg}
          totalPoints={totalPoints}
          totalCo2Kg={totalCo2Kg}
          onAddContribution={handleAddContribution}
          onClearHistory={handleClearHistory}
          onRestoreSample={handleRestoreSample}
          isRewardsModalOpen={isRewardsModalOpen}
          onOpenRewardsModal={() => setIsRewardsModalOpen(true)}
          onCloseRewardsModal={() => setIsRewardsModalOpen(false)}
          onRedeemVoucher={handleRedeemVoucher}
        />
      </main>

      <Footer lang={lang} onNavigate={navigateTo} />

      {/* Subtle Floating Confirmation Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-surface-container-low border border-primary/40 text-text-primary shadow-2xl flex items-center gap-2.5 text-[13px] font-semibold"
        >
          <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
