import React, { useEffect, useRef, useState } from 'react';
import {
  Language,
  ScanResult,
  WasteCategory,
  WasteSamplePreset,
} from '../types/ecosort';
import { UI_COPY } from '../data/translations';
import {
  DEFAULT_SCAN_EN,
  DEFAULT_SCAN_ID,
  ECOLENS_BG_IMAGE,
  SAMPLE_PRESETS,
} from '../data/ecosortData';

interface EcoLensScannerProps {
  lang: Language;
  externalResult?: ScanResult | null;
  onLogToContribution: (result: ScanResult) => void;
  onFindDropPoint: (category: WasteCategory) => void;
}

export const EcoLensScanner: React.FC<EcoLensScannerProps> = ({
  lang,
  externalResult,
  onLogToContribution,
  onFindDropPoint,
}) => {
  const t = UI_COPY[lang].scanner;

  const [scanResult, setScanResult] = useState<ScanResult>(
    lang === 'id' ? DEFAULT_SCAN_ID : DEFAULT_SCAN_EN
  );
  const [activePresetId, setActivePresetId] = useState<string>('pet-bottle');
  const [previewUrl, setPreviewUrl] = useState<string>(ECOLENS_BG_IMAGE);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [imgFailed, setImgFailed] = useState(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [justLogged, setJustLogged] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync default or preset language when toggling ID/EN if still on a preset
  useEffect(() => {
    if (externalResult) {
      setScanResult(externalResult);
      return;
    }
    if (!uploadedBase64 && activePresetId) {
      const preset = SAMPLE_PRESETS.find((p) => p.id === activePresetId);
      if (preset) {
        setScanResult(lang === 'id' ? preset.resultId : preset.resultEn);
      }
    }
  }, [lang, externalResult, activePresetId, uploadedBase64]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    setAnalyzeError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'id'
          ? 'Browser ini tidak mendukung akses kamera web. Gunakan fitur Unggah Foto Sampah.'
          : 'Web camera is not supported in this browser. Please upload a waste photo instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError(
        lang === 'id'
          ? 'Izin kamera ditolak atau perangkat kamera tidak ditemukan. Silakan unggah foto sampah.'
          : 'Camera permission denied or no camera found. Please upload a photo instead.'
      );
    }
  };

  const callAnalyzeApi = async (payload: {
    imageBase64?: string;
    mimeType?: string;
    itemHint?: string;
  }) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const response = await fetch('/api/analyze-waste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, lang }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }
      setScanResult(data as ScanResult);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === 'id'
          ? 'Gagal menghubungi layanan EcoLens AI.'
          : 'Failed to reach EcoLens AI service.';
      setAnalyzeError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setPreviewUrl(dataUrl);
    setUploadedBase64(dataUrl);
    setUploadedMime('image/jpeg');
    setActivePresetId('');
    stopCamera();
    await callAnalyzeApi({ imageBase64: dataUrl, mimeType: 'image/jpeg' });
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAnalyzeError(
        lang === 'id'
          ? 'Pilih file gambar (JPG, PNG, atau WebP).'
          : 'Please select an image file (JPG, PNG, or WebP).'
      );
      return;
    }
    stopCamera();
    setCameraError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreviewUrl(dataUrl);
      setUploadedBase64(dataUrl);
      setUploadedMime(file.type || 'image/jpeg');
      setActivePresetId('');
      setImgFailed(false);
      await callAnalyzeApi({ imageBase64: dataUrl, mimeType: file.type || 'image/jpeg' });
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: WasteSamplePreset) => {
    stopCamera();
    setCameraError(null);
    setAnalyzeError(null);
    setUploadedBase64(null);
    setActivePresetId(preset.id);
    setPreviewUrl(preset.imageUrl || ECOLENS_BG_IMAGE);
    setImgFailed(false);
    setScanResult(lang === 'id' ? preset.resultId : preset.resultEn);
  };

  const handleRescan = async () => {
    if (uploadedBase64) {
      await callAnalyzeApi({ imageBase64: uploadedBase64, mimeType: uploadedMime });
      return;
    }
    const preset = SAMPLE_PRESETS.find((p) => p.id === activePresetId) || SAMPLE_PRESETS[0];
    await callAnalyzeApi({
      itemHint: lang === 'id' ? preset.resultId.itemName : preset.resultEn.itemName,
    });
  };

  const handleLog = () => {
    onLogToContribution(scanResult);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 2400);
  };

  const getCategoryTheme = (category: WasteCategory) => {
    if (category === 'Organik') {
      return {
        pill: 'bg-organic-base/20 border-organic-base/30 text-primary',
        dot: 'bg-primary shadow-[0_0_6px_#4be277]',
        card: 'bg-organic-base/10 border-organic-base/30',
        iconBox: 'bg-organic-base/20 border-organic-base/40 text-primary',
        title: 'text-primary',
      };
    }
    if (category === 'Limbah B3') {
      return {
        pill: 'bg-hazardous-base/20 border-hazardous-base/30 text-hazardous-bright',
        dot: 'bg-hazardous-bright shadow-[0_0_6px_#f87171]',
        card: 'bg-hazardous-base/10 border-hazardous-base/30',
        iconBox: 'bg-hazardous-base/20 border-hazardous-base/40 text-hazardous-bright',
        title: 'text-hazardous-bright',
      };
    }
    if (category === 'Residu') {
      return {
        pill: 'bg-surface-container-high border-border-subtle text-text-secondary',
        dot: 'bg-text-muted',
        card: 'bg-surface-container border-border-subtle',
        iconBox: 'bg-surface-container-high border-border-subtle text-text-secondary',
        title: 'text-text-primary',
      };
    }
    return {
      pill: 'bg-inorganic-base/20 border-inorganic-base/30 text-inorganic-bright',
      dot: 'bg-inorganic-bright shadow-[0_0_6px_#fbbf24]',
      card: 'bg-inorganic-base/10 border-inorganic-base/30',
      iconBox: 'bg-inorganic-base/20 border-inorganic-base/40 text-inorganic-bright',
      title: 'text-inorganic-bright',
    };
  };

  const catTheme = getCategoryTheme(scanResult.category);

  return (
    <section id="ecolens" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 w-full scroll-mt-24">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-organic-base/20 border border-organic-base/30 text-primary text-[11px] uppercase tracking-wide font-bold mb-2">
            <span className="material-symbols-outlined text-[16px]">psychology</span>
            <span>{t.badge}</span>
          </div>
          <h2 className="font-display text-[28px] sm:text-[32px] text-text-primary font-bold tracking-[-0.02em] leading-tight">
            {t.title}
          </h2>
          <p className="text-[15px] text-text-muted mt-1">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isCameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-surface-base text-[12px] font-bold shadow-[0_0_16px_rgba(75,226,119,0.3)] hover:bg-organic-bright transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
              <span>{t.btnCamera}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={captureFromCamera}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-surface-base text-[12px] font-bold shadow-[0_0_16px_rgba(75,226,119,0.3)] hover:bg-organic-bright transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]">camera</span>
                <span>{t.btnCapture}</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-surface-container border border-border-subtle text-text-primary text-[12px] font-semibold hover:bg-surface-container-high transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">videocam_off</span>
                <span>{t.btnStopCamera}</span>
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container border border-border-subtle text-text-primary text-[12px] font-semibold hover:bg-surface-container-high transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>{t.btnUpload}</span>
          </button>
        </div>
      </div>

      {/* Quick Sample Presets Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-[12px] font-semibold text-text-muted mr-1">
          {t.quickPresetsLabel}
        </span>
        {SAMPLE_PRESETS.map((preset) => {
          const isCurrent = activePresetId === preset.id && !uploadedBase64 && !isCameraActive;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'bg-surface-container-high text-primary border-primary/40 shadow-sm'
                  : 'bg-surface-container-low text-text-muted border-border-glass hover:text-text-primary hover:border-border-subtle'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{preset.icon}</span>
              <span>{lang === 'id' ? preset.labelId : preset.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Split Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Kamera & Viewfinder Container */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files?.[0]);
            }}
            className="relative w-full h-[460px] bg-surface-container-lowest rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center p-6 border border-border-subtle"
          >
            {isCameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : !imgFailed && previewUrl ? (
              <img
                src={previewUrl}
                alt={scanResult.itemName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-75 brightness-75 contrast-110"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-surface-container-lowest via-surface-container to-surface-elevated flex items-center justify-center">
                <span className="material-symbols-outlined text-[110px] text-primary/20">
                  center_focus_strong
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-surface-base/30 pointer-events-none" />

            {/* Viewfinder Frame with Corner Brackets */}
            <div className="relative z-10 w-64 sm:w-72 h-64 sm:h-72 rounded-2xl flex flex-col justify-between p-3 pointer-events-none">
              <div className="flex justify-between">
                <span className="w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg shadow-[0_0_10px_#4be277]" />
                <span className="w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg shadow-[0_0_10px_#4be277]" />
              </div>

              {/* Animated Laser Scan Line */}
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_14px_#4be277] animate-scan-beam" />

              <div className="flex justify-between">
                <span className="w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg shadow-[0_0_10px_#4be277]" />
                <span className="w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg shadow-[0_0_10px_#4be277]" />
              </div>
            </div>

            {/* Analyzing Overlay */}
            {isAnalyzing && (
              <div className="absolute inset-0 z-30 bg-surface-base/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-organic-base/20 border border-primary/40 flex items-center justify-center text-primary animate-spin">
                  <span className="material-symbols-outlined text-[26px]">autorenew</span>
                </div>
                <span className="text-[14px] font-bold text-text-primary">{t.analyzing}</span>
              </div>
            )}

            {/* Target Locked Tag */}
            <div className="absolute top-5 left-5 right-5 sm:right-auto z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md text-text-primary border border-primary/30 text-[11px] shadow-lg max-w-full">
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
              <span className="font-bold tracking-wide truncate">
                {t.targetLocked} {scanResult.targetCode}
              </span>
            </div>

            {/* Bottom Action in Viewport */}
            <div className="absolute bottom-5 inset-x-5 z-20 flex items-center justify-between gap-3 bg-surface-container-lowest/85 backdrop-blur-md p-3 rounded-xl border border-border-glass">
              <div className="flex items-center gap-2 text-text-muted text-[13px] min-w-0">
                <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                  check_circle
                </span>
                <span className="truncate">{t.idealDistance}</span>
              </div>
              <button
                type="button"
                onClick={handleRescan}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary border border-border-subtle text-[11px] font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px] text-primary">sync</span>
                <span>{t.btnRescan}</span>
              </button>
            </div>
          </div>

          {(cameraError || analyzeError) && (
            <div className="mt-3 p-3.5 rounded-xl bg-hazardous-base/15 border border-hazardous-base/40 text-hazardous-bright text-[13px] flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
              <span>{cameraError || analyzeError}</span>
            </div>
          )}
        </div>

        {/* Right Column: Hasil Deteksi AI */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-surface-container-low border border-border-subtle p-6 rounded-2xl shadow-xl">
          <div className="flex flex-col gap-4">
            {/* Accuracy & Category Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-organic-base/20 border border-organic-base/30 text-primary text-[12px] font-bold shadow-[0_0_10px_rgba(34,197,94,0.15)] tabular-nums">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                <span>
                  {t.detectedPrefix} {scanResult.confidence.toFixed(1)}%)
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-bold ${catTheme.pill}`}
              >
                <span className={`w-2 h-2 rounded-full ${catTheme.dot}`} />
                <span>
                  {scanResult.category} ({scanResult.binColor})
                </span>
              </span>
            </div>

            {/* Item Title */}
            <div>
              <h3 className="font-display text-[28px] sm:text-[30px] text-text-primary font-bold leading-tight">
                {scanResult.itemName}
              </h3>
              <p className="text-[13px] text-text-muted font-medium mt-1">
                {scanResult.materialDetail}
              </p>
            </div>

            {/* Practical Action Steps List */}
            <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-surface-container border border-border-glass">
              <span className="text-[12px] text-text-primary font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">rule</span>
                <span>{t.handlingTitle}</span>
              </span>
              <p className="text-[14px] text-text-muted leading-relaxed">
                {scanResult.handlingSteps}
              </p>
            </div>

            {/* Destination Bin Highlight Card */}
            <div className={`p-4 rounded-xl border flex items-start gap-3 shadow-sm ${catTheme.card}`}>
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${catTheme.iconBox}`}
              >
                <span className="material-symbols-outlined text-[22px]">delete_sweep</span>
              </div>
              <div>
                <p className={`text-[14px] font-bold ${catTheme.title}`}>
                  {scanResult.destinationBinTitle}
                </p>
                <p className="text-[13px] text-text-muted mt-0.5">{scanResult.destinationBinNote}</p>
              </div>
            </div>
          </div>

          {/* Quick Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row gap-2.5 mt-4">
            <button
              type="button"
              onClick={handleLog}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-primary hover:bg-organic-bright text-surface-base text-[14px] font-bold py-3 px-4 rounded-xl shadow-[0_0_16px_rgba(75,226,119,0.3)] transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">
                {justLogged ? 'check_circle' : 'bookmark_add'}
              </span>
              <span>{justLogged ? t.loggedSuccess : t.logContribution}</span>
            </button>

            <button
              type="button"
              onClick={() => onFindDropPoint(scanResult.category)}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-surface-container hover:bg-surface-container-high text-text-primary text-[14px] font-semibold py-3 px-4 rounded-xl border border-border-subtle transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">near_me</span>
              <span>{t.findDropPoint}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
