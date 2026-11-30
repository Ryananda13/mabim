import React, { useMemo, useState } from 'react';
import { Language, VoucherItem, WasteCategory, WasteContribution } from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import { VOUCHERS_DATA } from '../data/ecosortData';

interface ContributionDashboardProps {
  lang: Language;
  contributions: WasteContribution[];
  totalWeightKg: number;
  totalPoints: number;
  totalCo2Kg: number;
  onAddContribution: (entry: {
    category: WasteCategory;
    itemName: string;
    weightKg: number;
  }) => void;
  onClearHistory: () => void;
  onRestoreSample: () => void;
  isRewardsModalOpen: boolean;
  onOpenRewardsModal: () => void;
  onCloseRewardsModal: () => void;
  onRedeemVoucher: (voucher: VoucherItem) => boolean;
}

export const ContributionDashboard: React.FC<ContributionDashboardProps> = ({
  lang,
  contributions,
  totalWeightKg,
  totalPoints,
  totalCo2Kg,
  onAddContribution,
  onClearHistory,
  onRestoreSample,
  isRewardsModalOpen,
  onOpenRewardsModal,
  onCloseRewardsModal,
  onRedeemVoucher,
}) => {
  const t = UI_COPY[lang].dashboard;

  const [category, setCategory] = useState<WasteCategory>('Anorganik');
  const [itemName, setItemName] = useState<string>(
    lang === 'id' ? 'Botol Plastik PET' : 'PET Plastic Bottle'
  );
  const [weightInput, setWeightInput] = useState<string>('1.2');
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [redeemFeedback, setRedeemFeedback] = useState<string | null>(null);

  const parsedWeight = Math.max(0.1, parseFloat(weightInput) || 0);
  const multiplier = category === 'Limbah B3' ? 40 : category === 'Organik' ? 15 : 25;
  const previewPoints = Math.max(5, Math.round(parsedWeight * multiplier));

  const treesEquivalent = Math.max(1, Math.round(totalCo2Kg / 11.8));
  const weeklyDeltaKg = useMemo(() => {
    const recent = contributions.slice(0, 3).reduce((acc, c) => acc + c.weightKg, 0);
    return Math.max(0, +(recent * 0.46).toFixed(1));
  }, [contributions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = itemName.trim() || (lang === 'id' ? 'Sampah Terpilah' : 'Sorted Waste');
    onAddContribution({
      category,
      itemName: cleanName,
      weightKg: parsedWeight,
    });
    setItemName('');
    setWeightInput('1.0');
  };

  const getCategoryBadge = (cat: WasteCategory) => {
    if (cat === 'Organik') {
      return 'bg-organic-base/20 border-organic-base/30 text-primary';
    }
    if (cat === 'Limbah B3') {
      return 'bg-hazardous-base/20 border-hazardous-base/30 text-hazardous-bright';
    }
    if (cat === 'Residu') {
      return 'bg-surface-container-high border-border-subtle text-text-secondary';
    }
    return 'bg-inorganic-base/20 border-inorganic-base/30 text-inorganic-bright';
  };

  const categoryTotals = useMemo(() => {
    const sums: Record<WasteCategory, number> = {
      Organik: 0,
      Anorganik: 0,
      'Limbah B3': 0,
      Residu: 0,
    };
    contributions.forEach((c) => {
      sums[c.category] = (sums[c.category] || 0) + c.weightKg;
    });
    const maxVal = Math.max(1, ...Object.values(sums));
    return { sums, maxVal };
  }, [contributions]);

  const handleDownloadCsv = () => {
    const headers = ['Tanggal', 'Kategori', 'Barang', 'Berat (kg)', 'Poin', 'CO2e (kg)'];
    const rows = contributions.map((c) => [
      `"${c.dateLabel}"`,
      `"${c.category}"`,
      `"${c.itemName.replace(/"/g, '""')}"`,
      c.weightKg.toFixed(1),
      c.points,
      c.co2Kg.toFixed(2),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ecosort-kontribusi.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="kontribusi"
      className="max-w-7xl mx-auto px-4 sm:px-8 py-16 w-full scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <span className="px-3 py-1 rounded-full bg-organic-base/20 border border-organic-base/30 text-primary text-[11px] uppercase font-bold inline-block">
            {t.badge}
          </span>
          <h2 className="font-display text-[28px] sm:text-[32px] text-text-primary font-bold tracking-[-0.02em] mt-1">
            {t.title}
          </h2>
          <p className="text-[15px] text-text-muted mt-1">{t.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface-container border border-border-subtle self-start md:self-auto">
          <span className="material-symbols-outlined text-primary text-[20px]">calendar_today</span>
          <span className="text-[12px] text-text-primary font-semibold whitespace-nowrap">
            {t.period}
          </span>
        </div>
      </div>

      {/* 3 Metrics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Metric 1 */}
        <div className="bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-lg flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-text-muted uppercase font-bold tracking-wider">
              {t.metric1Label}
            </span>
            <h3 className="font-display text-[32px] text-primary font-bold mt-1 tabular-nums">
              {totalWeightKg.toFixed(1)} kg
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] text-primary font-semibold mt-1 tabular-nums">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>
                +{weeklyDeltaKg.toFixed(1)} kg {t.metric1Sub}
              </span>
            </span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-organic-base/20 border border-organic-base/40 text-primary flex items-center justify-center shadow-[0_0_15px_rgba(75,226,119,0.2)] shrink-0">
            <span className="material-symbols-outlined text-[32px]">recycling</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-lg flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-text-muted uppercase font-bold tracking-wider">
              {t.metric2Label}
            </span>
            <h3 className="font-display text-[32px] text-secondary font-bold mt-1 tabular-nums">
              {totalPoints.toLocaleString()} Pts
            </h3>
            <button
              type="button"
              onClick={onOpenRewardsModal}
              className="text-[11px] text-text-muted hover:text-secondary underline-offset-2 hover:underline mt-1 block text-left cursor-pointer"
            >
              {t.metric2Action}
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenRewardsModal}
            aria-label={t.metric2Action}
            className="w-14 h-14 rounded-2xl bg-inorganic-base/20 border border-inorganic-base/40 text-secondary flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)] shrink-0 hover:scale-105 transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-[32px]">toll</span>
          </button>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-lg flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-text-muted uppercase font-bold tracking-wider">
              {t.metric3Label}
            </span>
            <h3 className="font-display text-[32px] text-text-primary font-bold mt-1 tabular-nums">
              {totalCo2Kg.toFixed(1)} kg
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] text-primary font-semibold mt-1 tabular-nums">
              <span className="material-symbols-outlined text-[16px]">forest</span>
              <span>
                {lang === 'id' ? `Setara ${treesEquivalent}` : `Equal to ${treesEquivalent}`}{' '}
                {t.metric3Sub}
              </span>
            </span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-surface-container-high border border-border-subtle text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[32px]">eco</span>
          </div>
        </div>
      </div>

      {/* 2-Column Lower Grid: Form & History Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Quick Entry Form */}
        <div className="lg:col-span-5 bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-organic-base/20 border border-organic-base/40 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">add_task</span>
              </div>
              <h3 className="font-display text-[20px] text-text-primary font-bold">
                {t.formTitle}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inputKategori"
                  className="text-[12px] text-text-primary font-semibold"
                >
                  {t.labelCat}
                </label>
                <div className="relative">
                  <select
                    id="inputKategori"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as WasteCategory)}
                    className="w-full h-11 px-4 rounded-xl bg-surface-container border border-border-subtle text-text-primary text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer"
                  >
                    <option className="bg-surface-container" value="Anorganik">
                      {lang === 'id'
                        ? 'Anorganik (Plastik, Kertas, Logam)'
                        : 'Inorganic (Plastic, Paper, Metal)'}
                    </option>
                    <option className="bg-surface-container" value="Organik">
                      {lang === 'id'
                        ? 'Organik (Kompos & Sisa Makanan)'
                        : 'Organic (Compost & Food Scraps)'}
                    </option>
                    <option className="bg-surface-container" value="Limbah B3">
                      {lang === 'id'
                        ? 'Limbah B3 (Elektronik & Kimia)'
                        : 'Hazardous B3 (Electronics & Chemicals)'}
                    </option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 text-outline pointer-events-none text-[20px]">
                    expand_more
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="inputNama" className="text-[12px] text-text-primary font-semibold">
                  {t.labelName}
                </label>
                <input
                  id="inputNama"
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder={t.placeholderName}
                  className="w-full h-11 px-4 rounded-xl bg-surface-container border border-border-subtle text-text-primary text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="inputBerat" className="text-[12px] text-text-primary font-semibold">
                  {t.labelWeight}
                </label>
                <div className="relative">
                  <input
                    id="inputBerat"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder="0.0"
                    className="w-full h-11 px-4 rounded-xl bg-surface-container border border-border-subtle text-text-primary text-[15px] focus:outline-none focus:ring-2 focus:ring-primary/40 pr-12 tabular-nums"
                  />
                  <span className="absolute right-4 top-3 text-[12px] text-outline font-bold">
                    KG
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-organic-bright text-surface-base text-[14px] font-bold py-3 rounded-xl shadow-[0_0_16px_rgba(75,226,119,0.35)] transition-all active:scale-95 cursor-pointer tabular-nums"
              >
                <span className="material-symbols-outlined text-[20px]">check</span>
                <span>
                  {t.submitPrefix}
                  {previewPoints}
                  {t.submitSuffix}
                </span>
              </button>
            </form>
          </div>

          <p className="text-[13px] text-text-muted mt-4 text-center">{t.formHint}</p>
        </div>

        {/* Riwayat Kontribusi Terkini (Table Card) */}
        <div className="lg:col-span-7 bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-surface-container border border-border-glass text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">history</span>
                </div>
                <h3 className="font-display text-[20px] text-text-primary font-bold">
                  {t.historyTitle}
                </h3>
              </div>

              {contributions.length > 0 ? (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[12px] text-hazardous-bright hover:underline font-semibold cursor-pointer"
                >
                  {t.clearHistory}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRestoreSample}
                  className="text-[12px] text-primary hover:underline font-semibold cursor-pointer"
                >
                  {t.restoreSample}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container border-b border-border-glass text-text-muted text-[11px] uppercase tracking-wider font-bold">
                    <th className="p-3 rounded-l-xl">{lang === 'id' ? 'Tanggal' : 'Date'}</th>
                    <th className="p-3">{lang === 'id' ? 'Kategori' : 'Category'}</th>
                    <th className="p-3">{lang === 'id' ? 'Barang' : 'Item'}</th>
                    <th className="p-3 text-right">{lang === 'id' ? 'Berat' : 'Weight'}</th>
                    <th className="p-3 rounded-r-xl text-right">
                      {lang === 'id' ? 'Poin' : 'Points'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-glass text-[13px]">
                  {contributions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-text-muted text-[13px]">
                        {t.emptyHistory}
                      </td>
                    </tr>
                  ) : (
                    contributions.slice(0, 6).map((row) => (
                      <tr key={row.id} className="hover:bg-surface-container/60 transition-colors">
                        <td className="p-3 text-text-muted whitespace-nowrap">{row.dateLabel}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold inline-block whitespace-nowrap ${getCategoryBadge(
                              row.category
                            )}`}
                          >
                            {row.category}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-text-primary">{row.itemName}</td>
                        <td className="p-3 text-right font-medium text-text-secondary tabular-nums whitespace-nowrap">
                          {row.weightKg.toFixed(1)} kg
                        </td>
                        <td className="p-3 text-right text-primary font-bold tabular-nums whitespace-nowrap">
                          +{row.points} Pts
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 flex items-center justify-between text-text-muted text-[13px] border-t border-border-glass">
            <span className="tabular-nums">
              {t.showingPrefix} {Math.min(6, contributions.length)} {t.showingSuffix}
            </span>
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="text-primary text-[12px] font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t.fullReport}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      {/* Rewards Redemption Modal */}
      {isRewardsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onCloseRewardsModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-surface-container-low border border-border-subtle shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-border-glass flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-inorganic-base/20 border border-inorganic-base/40 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">toll</span>
                </div>
                <div>
                  <h3 className="font-display text-[18px] font-bold text-text-primary">
                    {lang === 'id' ? 'Tukar EcoPoints' : 'Redeem EcoPoints'}
                  </h3>
                  <p className="text-[12px] text-secondary font-semibold tabular-nums">
                    {lang === 'id' ? 'Saldo Anda:' : 'Your Balance:'}{' '}
                    {totalPoints.toLocaleString()} Pts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseRewardsModal}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-text-muted hover:text-text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-5 flex flex-col gap-3 max-h-[65vh] overflow-y-auto">
              {redeemFeedback && (
                <div className="p-3 rounded-xl bg-organic-base/20 border border-primary/40 text-primary text-[13px] font-semibold">
                  {redeemFeedback}
                </div>
              )}

              {VOUCHERS_DATA.map((v) => {
                const canAfford = totalPoints >= v.pointsCost;
                return (
                  <div
                    key={v.id}
                    className="p-4 rounded-xl bg-surface-container border border-border-glass flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-border-subtle flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined text-[22px]">{v.icon}</span>
                      </div>
                      <div>
                        <p className="text-[14px] font-bold text-text-primary">
                          {lang === 'id' ? v.titleId : v.titleEn}
                        </p>
                        <p className="text-[12px] text-text-muted">
                          {v.partner} · {v.valueLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        const ok = onRedeemVoucher(v);
                        if (ok) {
                          setRedeemFeedback(
                            lang === 'id'
                              ? `Berhasil menukar "${v.titleId}"! Kode voucher dikirim ke akun Anda.`
                              : `Redeemed "${v.titleEn}"! Voucher code has been added to your account.`
                          );
                        }
                      }}
                      className={`px-3.5 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap shrink-0 tabular-nums transition-all cursor-pointer ${
                        canAfford
                          ? 'bg-primary text-surface-base hover:bg-organic-bright'
                          : 'bg-surface-container-high text-text-muted opacity-50 cursor-not-allowed'
                      }`}
                    >
                      {v.pointsCost} Pts
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Full Report Modal */}
      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsReportModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-surface-container-low border border-border-subtle shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-border-glass flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                {lang === 'id' ? 'Laporan Dampak Daur Ulang Lengkap' : 'Full Recycling Impact Report'}
              </h3>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-text-muted hover:text-text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-5 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
              {/* Category Distribution */}
              <div className="p-4 rounded-xl bg-surface-container border border-border-glass flex flex-col gap-3">
                <p className="text-[13px] font-bold text-text-primary">
                  {lang === 'id' ? 'Komposisi Berat Setoran Terbaru' : 'Recent Deposit Composition'}
                </p>
                {(['Anorganik', 'Organik', 'Limbah B3'] as WasteCategory[]).map((cat) => {
                  const val = categoryTotals.sums[cat];
                  const pct = Math.round((val / categoryTotals.maxVal) * 100);
                  const barColor =
                    cat === 'Organik'
                      ? 'bg-primary'
                      : cat === 'Limbah B3'
                      ? 'bg-hazardous-bright'
                      : 'bg-inorganic-bright';
                  return (
                    <div key={cat} className="flex flex-col gap-1">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-text-secondary font-medium">{cat}</span>
                        <span className="text-text-primary font-bold tabular-nums">
                          {val.toFixed(1)} kg
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-text-muted tabular-nums">
                  {contributions.length} {lang === 'id' ? 'total catatan transaksi' : 'total entries'}
                </span>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={contributions.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-surface-base text-[12px] font-bold hover:bg-organic-bright transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  <span>{lang === 'id' ? 'Unduh CSV' : 'Download CSV'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
