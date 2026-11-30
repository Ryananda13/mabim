import React, { useState } from 'react';
import { Language } from '../types/ecosort';
import { UI_COPY } from '../data/translations';

interface SortingGuideSectionProps {
  lang: Language;
}

export const SortingGuideSection: React.FC<SortingGuideSectionProps> = ({ lang }) => {
  const t = UI_COPY[lang].guide;
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const getAccentClasses = (accent: string) => {
    if (accent === 'organic') {
      return {
        cardHover: 'hover:border-primary/40 hover:shadow-[0_0_20px_rgba(75,226,119,0.15)]',
        numBox:
          'bg-organic-base/20 border-organic-base/40 text-primary shadow-[0_0_10px_rgba(75,226,119,0.2)]',
        iconColor: 'text-primary',
      };
    }
    if (accent === 'inorganic') {
      return {
        cardHover: 'hover:border-inorganic-base/40 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]',
        numBox:
          'bg-inorganic-base/20 border-inorganic-base/40 text-inorganic-bright shadow-[0_0_10px_rgba(245,158,11,0.2)]',
        iconColor: 'text-inorganic-bright',
      };
    }
    if (accent === 'hazardous') {
      return {
        cardHover: 'hover:border-hazardous-base/40 hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]',
        numBox:
          'bg-hazardous-base/20 border-hazardous-base/40 text-hazardous-bright shadow-[0_0_10px_rgba(239,68,68,0.2)]',
        iconColor: 'text-hazardous-bright',
      };
    }
    return {
      cardHover: 'hover:border-primary/40 hover:shadow-[0_0_20px_rgba(75,226,119,0.15)]',
      numBox: 'bg-surface-container-high border-border-subtle text-text-primary',
      iconColor: 'text-primary',
    };
  };

  return (
    <section
      id="panduan"
      className="w-full bg-surface-container-lowest/60 border-y border-border-glass py-16 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 flex flex-col items-center gap-2">
          <span className="px-3.5 py-1 rounded-full bg-organic-base/20 border border-organic-base/30 text-primary text-[11px] uppercase tracking-wider font-bold">
            {t.badge}
          </span>
          <h2 className="font-display text-[28px] sm:text-[32px] text-text-primary font-bold tracking-[-0.02em]">
            {t.title}
          </h2>
          <p className="text-[15px] text-text-muted">{t.subtitle}</p>
        </div>

        {/* 4-Card Horizontal Desktop Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.steps.map((step) => {
            const styles = getAccentClasses(step.accent);
            const isExpanded = expandedStep === step.num;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setExpandedStep(isExpanded ? null : step.num)}
                className={`text-left flex flex-col justify-between bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-sm transition-all group cursor-pointer ${styles.cardHover}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-display text-[18px] font-bold tabular-nums ${styles.numBox}`}
                    >
                      {step.num}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-full bg-surface-container border border-border-glass flex items-center justify-center group-hover:scale-110 transition-transform ${styles.iconColor}`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{step.icon}</span>
                    </div>
                  </div>
                  <h3 className="font-display text-[20px] text-text-primary font-bold mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[13px] text-text-muted leading-relaxed">{step.desc}</p>
                </div>

                {isExpanded && (
                  <ul className="mt-4 pt-3 border-t border-border-glass flex flex-col gap-1.5">
                    {step.checklist.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-1.5 text-[12px] text-text-secondary"
                      >
                        <span
                          className={`material-symbols-outlined text-[15px] shrink-0 mt-0.5 ${styles.iconColor}`}
                        >
                          check
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
