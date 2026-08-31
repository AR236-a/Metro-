import { MetroCity, MetroCityId, MetroLine, MetroStation } from '../types/metro';
import { METRO_LINES as DELHI_LINES, ALL_DMRC_STATIONS, LINE_ORDERED_STATIONS as DELHI_ORDERED_STATIONS } from './dmrcStations';
import { MUMBAI_METRO_LINES, MUMBAI_METRO_STATIONS, MUMBAI_ORDERED_STATIONS } from './mumbaiStations';
import { CHENNAI_METRO_LINES, CHENNAI_METRO_STATIONS, CHENNAI_ORDERED_STATIONS } from './chennaiStations';

export const METRO_CITIES: Record<MetroCityId, MetroCity> = {
  delhi: {
    id: 'delhi',
    name: 'Delhi NCR Metro (DMRC)',
    shortName: 'Delhi Metro',
    nativeName: 'दिल्ली मेट्रो (DMRC)',
    tagline: 'The Rapid Transit Lifeline of National Capital Region',
    operator: 'Delhi Metro Rail Corporation Ltd.',
    operatorShort: 'DMRC',
    smartCardName: 'DMRC Metro Smart Card',
    smartCardDiscount: '10% Peak / 20% Off-Peak',
    helpline: '155370',
    womenHelpline: '1091',
    totalLines: 12,
    totalStations: 256,
    networkLengthKm: 393.0,
    badgeBg: 'bg-red-500',
    accentColor: '#DC2626',
  },
  mumbai: {
    id: 'mumbai',
    name: 'Mumbai Metro (Maha Metro & MMMOCL)',
    shortName: 'Mumbai Metro',
    nativeName: 'मुंबई मेट्रो (MMMOCL)',
    tagline: 'Connecting Suburbs, Western Express Highway & Coastal Hubs',
    operator: 'Maha Mumbai Metro Operation Corporation & Metro One',
    operatorShort: 'MMMOCL',
    smartCardName: 'Mumbai 1 Metro Card (NCMC)',
    smartCardDiscount: '10% Discount on all Trips',
    helpline: '1800 889 0505',
    womenHelpline: '103',
    totalLines: 5,
    totalStations: 65,
    networkLengthKm: 91.1,
    badgeBg: 'bg-blue-600',
    accentColor: '#2563EB',
  },
  chennai: {
    id: 'chennai',
    name: 'Chennai Metro (CMRL)',
    shortName: 'Chennai Metro',
    nativeName: 'சென்னை மெட்ரோ (CMRL)',
    tagline: 'Fast, Air-Conditioned Corridor Linking Coastal Coromandel',
    operator: 'Chennai Metro Rail Limited',
    operatorShort: 'CMRL',
    smartCardName: 'Singara Chennai Travel Card (NCMC)',
    smartCardDiscount: '20% Flat Discount on QR & Cards',
    helpline: '1860 425 1515',
    womenHelpline: '1091',
    totalLines: 3,
    totalStations: 42,
    networkLengthKm: 54.1,
    badgeBg: 'bg-emerald-600',
    accentColor: '#16A34A',
  },
};

export const ALL_METRO_CITIES: MetroCity[] = Object.values(METRO_CITIES);

// Ensure Delhi stations and lines carry cityId
const normalizedDelhiLines: MetroLine[] = DELHI_LINES.map((l) => ({
  ...l,
  cityId: 'delhi' as MetroCityId,
}));

const normalizedDelhiStations: MetroStation[] = ALL_DMRC_STATIONS.map((s) => ({
  ...s,
  cityId: 'delhi' as MetroCityId,
}));

export const ALL_SYSTEM_LINES: Record<MetroCityId, MetroLine[]> = {
  delhi: normalizedDelhiLines,
  mumbai: MUMBAI_METRO_LINES,
  chennai: CHENNAI_METRO_LINES,
};

export const ALL_SYSTEM_STATIONS: Record<MetroCityId, MetroStation[]> = {
  delhi: normalizedDelhiStations,
  mumbai: MUMBAI_METRO_STATIONS,
  chennai: CHENNAI_METRO_STATIONS,
};

export const ALL_ORDERED_STATIONS: Record<MetroCityId, Record<string, string[]>> = {
  delhi: DELHI_ORDERED_STATIONS,
  mumbai: MUMBAI_ORDERED_STATIONS,
  chennai: CHENNAI_ORDERED_STATIONS,
};

export function getLinesForCity(cityId: MetroCityId): MetroLine[] {
  return ALL_SYSTEM_LINES[cityId] || ALL_SYSTEM_LINES.delhi;
}

export function getStationsForCity(cityId: MetroCityId): MetroStation[] {
  return ALL_SYSTEM_STATIONS[cityId] || ALL_SYSTEM_STATIONS.delhi;
}

export function getOrderedStationsForCity(cityId: MetroCityId): Record<string, string[]> {
  return ALL_ORDERED_STATIONS[cityId] || ALL_ORDERED_STATIONS.delhi;
}

export function getAllStationsCombined(): MetroStation[] {
  return [
    ...normalizedDelhiStations,
    ...MUMBAI_METRO_STATIONS,
    ...CHENNAI_METRO_STATIONS,
  ];
}
