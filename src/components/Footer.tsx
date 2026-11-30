import React, { useState } from 'react';
import { Language } from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import { ECO_TIPS } from '../data/ecosortData';

interface FooterProps {
  lang: Language;
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onNavigate }) => {
  const t = UI_COPY[lang].footer;
  const tips = ECO_TIPS[lang];
  const [tipIndex, setTipIndex] = useState(0);
  const [infoModal, setInfoModal] = useState<'privacy' | 'terms' | 'help' | null>(null);

  const currentTip = tips[tipIndex % tips.length];

  const getModalContent = () => {
    if (infoModal === 'privacy') {
      return {
        title: t.privacy,
        body:
          lang === 'id'
            ? 'EcoSort memproses foto pemindaian sampah secara langsung melalui API EcoLens AI tanpa menyimpan foto pribadi Anda di server permanen. Riwayat kontribusi dan poin tersimpan lokal pada browser Anda.'
            : 'EcoSort processes waste scan photos directly via the EcoLens AI API without permanently storing personal photos on our servers. Contribution logs and EcoPoints are saved locally in your browser.',
      };
    }
    if (infoModal === 'terms') {
      return {
        title: t.terms,
        body:
          lang === 'id'
            ? 'EcoPoints diberikan berdasarkan perkiraan berat dan kategori sampah yang dipilah. Penukaran voucher memerlukan verifikasi penyerahan fisik pada Bank Sampah atau Drop Point mitra EcoSort.'
            : 'EcoPoints are estimated based on waste weight and category. Voucher redemption requires physical drop-off verification at partnered Waste Banks or EcoSort Drop Points.',
      };
    }
    return {
      title: t.help,
      body:
        lang === 'id'
          ? 'Butuh bantuan pemilahan? Gunakan EcoLens AI untuk memotret kemasan, periksa kode daur ulang (1-7) di bawah wadah plastik, atau hubungi koordinator Bank Sampah setempat.'
          : 'Need sorting assistance? Snap a photo with EcoLens AI, check resin codes (1-7) underneath plastic packaging, or visit your nearest community Waste Bank.',
    };
  };

  const modalData = infoModal ? getModalContent() : null;

  return (
    <footer className="w-full bg-surface-container-lowest border-t border-border-subtle mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-organic-base/20 border border-organic-base/40 flex items-center justify-center text-primary shadow-[0_0_12px_rgba(75,226,119,0.25)]">
                <span className="material-symbols-outlined text-[22px]">eco</span>
              </div>
              <span className="font-display text-[20px] text-text-primary font-bold tracking-tight">
                EcoSort
              </span>
            </div>
            <p className="text-[13px] text-text-muted max-w-sm leading-relaxed">{t.desc}</p>
            <div className="flex items-center gap-2 text-text-muted">
              <button
                type="button"
                onClick={() => onNavigate('fasilitas')}
                aria-label="Jejaring Drop Point"
                className="w-9 h-9 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center hover:bg-surface-container-high hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">public</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('panduan')}
                aria-label="Panduan Pemilahan"
                className="w-9 h-9 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center hover:bg-surface-container-high hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">rss_feed</span>
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('help')}
                aria-label="Pusat Bantuan"
                className="w-9 h-9 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center hover:bg-surface-container-high hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">forum</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kontribusi')}
                aria-label="Kontribusi"
                className="w-9 h-9 rounded-xl bg-surface-container border border-border-subtle flex items-center justify-center hover:bg-surface-container-high hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">alternate_email</span>
              </button>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 flex flex-col gap-2">
            <h3 className="text-[13px] text-text-primary font-bold uppercase tracking-wider mb-1">
              {t.quickNav}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="text-left text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {UI_COPY[lang].nav.home}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ecolens')}
              className="text-left text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {UI_COPY[lang].nav.scanner}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('panduan')}
              className="text-left text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {UI_COPY[lang].nav.guide}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kategori-sampah')}
              className="text-left text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {UI_COPY[lang].nav.categories}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('fasilitas')}
              className="text-left text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {UI_COPY[lang].nav.facilities}
            </button>
          </div>

          {/* Waste Classification Legend */}
          <div className="lg:col-span-3 flex flex-col gap-2">
            <h3 className="text-[13px] text-text-primary font-bold uppercase tracking-wider mb-1">
              {t.classificationTitle}
            </h3>
            <div className="flex items-center gap-2 text-[13px] text-text-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-organic-base inline-block shadow-[0_0_6px_#22c55e]" />
              <span>{t.classOrganic}</span>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-text-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-inorganic-base inline-block shadow-[0_0_6px_#f59e0b]" />
              <span>{t.classInorganic}</span>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-text-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-hazardous-base inline-block shadow-[0_0_6px_#ef4444]" />
              <span>{t.classB3}</span>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-text-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-outline inline-block" />
              <span>{t.classResidue}</span>
            </div>
          </div>

          {/* Eco Tips */}
          <div className="lg:col-span-3 flex flex-col gap-2">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[13px] text-text-primary font-bold uppercase tracking-wider">
                {t.tipsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setTipIndex((i) => (i + 1) % tips.length)}
                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
              >
                {t.nextTip}
              </button>
            </div>
            <div className="p-4 rounded-xl bg-surface-container border border-border-subtle flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-primary text-[12px] font-bold">
                <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                <span>{currentTip.title}</span>
              </div>
              <p className="text-[13px] text-text-muted leading-relaxed">{currentTip.body}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-border-glass">
          <span className="text-[13px] text-text-muted">{t.copyright}</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {t.privacy}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('terms')}
              className="text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {t.terms}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('help')}
              className="text-[13px] text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              {t.help}
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info Modal */}
      {modalData && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-low border border-border-subtle p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-[18px] font-bold text-text-primary">
                {modalData.title}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-text-muted hover:text-text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-[14px] text-text-muted leading-relaxed">{modalData.body}</p>
          </div>
        </div>
      )}
    </footer>
  );
};
