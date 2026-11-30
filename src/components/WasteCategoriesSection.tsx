import React, { useState } from 'react';
import { Language } from '../types/ecosort';
import { CATEGORY_GUIDES, UI_COPY } from '../data/translations';

interface WasteCategoriesSectionProps {
  lang: Language;
}

type CategoryTab = 'Organik' | 'Anorganik' | 'Limbah B3';

export const WasteCategoriesSection: React.FC<WasteCategoriesSectionProps> = ({ lang }) => {
  const t = UI_COPY[lang].categories;
  const [activeTab, setActiveTab] = useState<CategoryTab>('Organik');

  const content = CATEGORY_GUIDES[lang][activeTab];

  const getTabTheme = (tab: CategoryTab) => {
    if (tab === 'Organik') {
      return {
        dot: 'bg-organic-base',
        activeBtn: 'bg-primary text-surface-base shadow-[0_0_12px_rgba(75,226,119,0.3)]',
        iconBox:
          'bg-organic-base/20 border-organic-base/40 text-primary shadow-[0_0_14px_rgba(34,197,94,0.2)]',
        accentText: 'text-primary',
        badge: 'bg-organic-base/20 border-organic-base/30 text-primary',
      };
    }
    if (tab === 'Anorganik') {
      return {
        dot: 'bg-inorganic-base',
        activeBtn: 'bg-inorganic-base text-surface-base shadow-[0_0_12px_rgba(245,158,11,0.3)]',
        iconBox:
          'bg-inorganic-base/20 border-inorganic-base/40 text-inorganic-bright shadow-[0_0_14px_rgba(245,158,11,0.2)]',
        accentText: 'text-inorganic-bright',
        badge: 'bg-inorganic-base/20 border-inorganic-base/30 text-inorganic-bright',
      };
    }
    return {
      dot: 'bg-hazardous-base',
      activeBtn: 'bg-hazardous-base text-white shadow-[0_0_12px_rgba(239,68,68,0.3)]',
      iconBox:
        'bg-hazardous-base/20 border-hazardous-base/40 text-hazardous-bright shadow-[0_0_14px_rgba(239,68,68,0.2)]',
      accentText: 'text-hazardous-bright',
      badge: 'bg-hazardous-base/20 border-hazardous-base/30 text-hazardous-bright',
    };
  };

  const activeTheme = getTabTheme(activeTab);

  return (
    <section
      id="kategori-sampah"
      className="max-w-7xl mx-auto px-4 sm:px-8 py-16 w-full scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-[12px] text-primary uppercase font-bold tracking-wider">
            {t.kicker}
          </span>
          <h2 className="font-display text-[28px] sm:text-[32px] text-text-primary font-bold tracking-[-0.02em] mt-1">
            {t.title}
          </h2>
        </div>

        {/* Category Switcher Tabs */}
        <div className="inline-flex flex-wrap p-1.5 rounded-xl bg-surface-container-low border border-border-subtle shadow-sm gap-1">
          {(['Organik', 'Anorganik', 'Limbah B3'] as CategoryTab[]).map((tab) => {
            const isActive = activeTab === tab;
            const theme = getTabTheme(tab);
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-[12px] transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? `font-bold ${theme.activeBtn}`
                    : 'font-semibold text-text-muted hover:text-text-primary'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${isActive ? 'bg-surface-base' : theme.dot}`}
                />
                <span>{t.tabs[tab]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Container */}
      <div className="bg-surface-container-low border border-border-subtle p-6 sm:p-10 rounded-2xl shadow-xl">
        {/* Header inside card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 gap-3 border-b border-border-glass">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${activeTheme.iconBox}`}
            >
              <span className="material-symbols-outlined text-[26px]">{content.icon}</span>
            </div>
            <div>
              <span
                className={`text-[11px] uppercase font-bold tracking-wide ${activeTheme.accentText}`}
              >
                {content.badge}
              </span>
              <h3 className="font-display text-[22px] sm:text-[24px] text-text-primary font-bold">
                {content.title}
              </h3>
            </div>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full border text-[11px] font-bold self-start sm:self-center shadow-sm whitespace-nowrap ${activeTheme.badge}`}
          >
            {content.pillBadge}
          </span>
        </div>

        {/* Two Equal Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6">
          {/* Column A: Examples */}
          <div className="p-6 rounded-xl bg-surface-container border border-border-glass flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className={`material-symbols-outlined text-[20px] ${activeTheme.accentText}`}>
                fact_check
              </span>
              <h4 className="font-display text-[18px] text-text-primary font-bold">
                {t.examplesTitle}
              </h4>
            </div>
            <ul className="flex flex-col gap-2.5">
              {content.examples.map((ex, i) => (
                <li key={i} className="flex items-start gap-2 text-[15px] text-text-secondary">
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 mt-0.5 ${activeTheme.accentText}`}
                  >
                    check
                  </span>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column B: Integrated Processing */}
          <div className="p-6 rounded-xl bg-surface-container border border-border-glass flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className={`material-symbols-outlined text-[20px] ${activeTheme.accentText}`}>
                cycle
              </span>
              <h4 className="font-display text-[18px] text-text-primary font-bold">
                {t.methodsTitle}
              </h4>
            </div>
            <div className="flex flex-col gap-2.5">
              {content.methods.map((method, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-surface-container-low border border-border-subtle shadow-sm flex items-start gap-3"
                >
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 mt-0.5 ${activeTheme.accentText}`}
                  >
                    {method.icon}
                  </span>
                  <div>
                    <span className="text-[13px] text-text-primary font-bold">{method.title}</span>
                    <p className="text-[13px] text-text-muted mt-0.5">{method.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
