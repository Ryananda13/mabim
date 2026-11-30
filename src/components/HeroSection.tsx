import React, { useState } from 'react';
import { Language } from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import { HERO_SCANNER_IMAGE } from '../data/ecosortData';

interface HeroSectionProps {
  lang: Language;
  onStartScan: () => void;
  onViewGuide: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onStartScan,
  onViewGuide,
}) => {
  const t = UI_COPY[lang].hero;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div id="beranda" className="relative w-full overflow-hidden">
      {/* Top Ambient Highlight / Soft Glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-gradient-to-b from-primary/15 via-organic-base/5 to-transparent blur-3xl pointer-events-none rounded-full" />

      <section className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Hero Text Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-surface-container border border-primary/30 text-primary text-[12px] font-semibold tracking-wide shadow-[0_0_16px_rgba(75,226,119,0.15)]">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#4be277]" />
              <span>{t.kicker}</span>
            </div>

            <h1 className="font-display text-[36px] sm:text-[48px] text-text-primary font-extrabold tracking-[-0.03em] leading-[1.12] [text-wrap:balance]">
              {t.titleStart}
              <span className="text-primary underline decoration-primary/40 decoration-wavy decoration-2 drop-shadow-[0_0_25px_rgba(75,226,119,0.35)]">
                {t.titleHighlight}
              </span>
            </h1>

            <p className="text-[17px] sm:text-[18px] text-text-muted max-w-2xl leading-[1.65]">
              {t.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onStartScan}
                className="inline-flex items-center gap-2 bg-primary hover:bg-organic-bright text-surface-base text-[14px] font-bold px-6 py-3 rounded-xl shadow-[0_0_24px_rgba(75,226,119,0.35)] transition-all active:scale-95 group cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px] group-hover:rotate-12 transition-transform">
                  center_focus_strong
                </span>
                <span>{t.ctaScan}</span>
              </button>

              <button
                type="button"
                onClick={onViewGuide}
                className="inline-flex items-center gap-2 bg-surface-container hover:bg-surface-container-high text-text-primary text-[14px] font-semibold px-6 py-3 rounded-xl transition-all border border-border-subtle cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">menu_book</span>
                <span>{t.ctaGuide}</span>
              </button>
            </div>

            {/* Trust Badges / Stats Strip */}
            <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl">
              <div className="flex flex-col p-4 rounded-xl bg-surface-container-low border border-border-glass shadow-sm">
                <span className="font-display text-[24px] text-primary font-bold tabular-nums">
                  {t.stat1Val}
                </span>
                <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold mt-0.5">
                  {t.stat1Label}
                </span>
              </div>
              <div className="flex flex-col p-4 rounded-xl bg-surface-container-low border border-border-glass shadow-sm">
                <span className="font-display text-[24px] text-secondary font-bold tabular-nums">
                  {t.stat2Val}
                </span>
                <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold mt-0.5">
                  {t.stat2Label}
                </span>
              </div>
              <div className="flex flex-col p-4 rounded-xl bg-surface-container-low border border-border-glass shadow-sm">
                <span className="font-display text-[24px] text-text-primary font-bold tabular-nums">
                  {t.stat3Val}
                </span>
                <span className="text-[11px] text-text-muted uppercase tracking-wider font-bold mt-0.5">
                  {t.stat3Label}
                </span>
              </div>
            </div>
          </div>

          {/* Hero Visual Preview Column */}
          <div className="lg:col-span-5 relative">
            <div className="relative bg-surface-container-low border border-border-subtle rounded-2xl p-4 shadow-2xl overflow-hidden">
              {/* Simulated Scanner App Card */}
              <div className="relative w-full h-[380px] rounded-xl overflow-hidden flex items-end border border-border-glass bg-surface-container-lowest">
                {!imgFailed ? (
                  <img
                    src={HERO_SCANNER_IMAGE}
                    alt="Close up high-tech view of a clear plastic beverage bottle held inside an automated smart recycling camera frame"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover brightness-90 contrast-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-surface-container-lowest via-surface-elevated to-organic-deep/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[96px] text-primary/40">
                      recycling
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-surface-base/60 to-transparent" />

                {/* Floating AI Result Tag */}
                <div className="relative z-10 w-full p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-inorganic-base/20 border border-inorganic-base/40 text-inorganic-bright text-[11px] font-bold uppercase tracking-wide shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-inorganic-bright shadow-[0_0_6px_#fbbf24]" />
                      <span>{t.previewTag}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-surface-base/80 backdrop-blur-md text-text-primary border border-border-glass text-[11px] font-bold tabular-nums">
                      {t.previewConfidence}
                    </span>
                  </div>
                  <div className="text-text-primary">
                    <h3 className="font-display text-[20px] font-bold text-text-primary leading-tight">
                      {t.previewTitle}
                    </h3>
                    <p className="text-[13px] text-text-muted">{t.previewSub}</p>
                  </div>
                </div>
              </div>

              {/* Overlapping floating widget */}
              <div className="-mt-6 relative z-20 mx-4 p-4 bg-surface-container border border-border-subtle rounded-xl shadow-xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-organic-base/20 border border-organic-base/40 flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[22px]">energy_savings_leaf</span>
                  </div>
                  <div>
                    <p className="text-[12px] text-text-primary font-bold">{t.widgetTitle}</p>
                    <p className="text-[13px] text-text-muted">{t.widgetSub}</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-primary text-[24px] shrink-0">
                  verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
