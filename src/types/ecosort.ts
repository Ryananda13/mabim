export type Language = 'id' | 'en';

export type WasteCategory = 'Organik' | 'Anorganik' | 'Limbah B3' | 'Residu';

export type BinColor = 'Hijau' | 'Kuning' | 'Merah' | 'Abu-abu';

export interface ScanResult {
  itemName: string;
  materialDetail: string;
  targetCode: string;
  category: WasteCategory;
  binColor: BinColor;
  confidence: number;
  handlingSteps: string;
  destinationBinTitle: string;
  destinationBinNote: string;
  estimatedWeightKg: number;
  co2SavedKg: number;
  pointsReward: number;
}

export interface WasteSamplePreset {
  id: string;
  labelId: string;
  labelEn: string;
  imageUrl?: string;
  icon: string;
  resultId: ScanResult;
  resultEn: ScanResult;
}

export interface WasteContribution {
  id: string;
  dateLabel: string;
  category: WasteCategory;
  itemName: string;
  weightKg: number;
  points: number;
  co2Kg: number;
  createdAt: number;
}

export type FacilityFilterType = 'all' | 'Anorganik' | 'Organik' | 'Limbah B3';

export interface Facility {
  id: string;
  name: string;
  category: 'Organik' | 'Anorganik' | 'Limbah B3';
  address: string;
  hours: string;
  distanceKm: number;
  lat: number;
  lng: number;
  mapPinX: number; // percentage on stylized map
  mapPinY: number; // percentage on stylized map
  acceptedItemsId: string[];
  acceptedItemsEn: string[];
  mapsQuery: string;
}

export interface SearchableWasteItem {
  id: string;
  nameId: string;
  nameEn: string;
  category: WasteCategory;
  binColor: BinColor;
  tipId: string;
  tipEn: string;
  sampleResultId: ScanResult;
  sampleResultEn: ScanResult;
}

export interface VoucherItem {
  id: string;
  titleId: string;
  titleEn: string;
  partner: string;
  pointsCost: number;
  valueLabel: string;
  icon: string;
}
