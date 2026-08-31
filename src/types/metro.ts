export type MetroCityId = 'delhi' | 'mumbai' | 'chennai';

export interface MetroCity {
  id: MetroCityId;
  name: string;
  shortName: string;
  nativeName: string;
  tagline: string;
  operator: string;
  operatorShort: string;
  smartCardName: string;
  smartCardDiscount: string;
  helpline: string;
  womenHelpline: string;
  totalLines: number;
  totalStations: number;
  networkLengthKm: number;
  badgeBg: string;
  accentColor: string;
  bannerImage?: string;
}

export type MetroLineId = 
  // Delhi Lines
  | 'yellow' 
  | 'blue' 
  | 'red' 
  | 'violet' 
  | 'pink' 
  | 'magenta' 
  | 'green' 
  | 'airport' 
  | 'grey'
  | 'rapid'
  | 'aqua'
  // Mumbai Lines
  | 'mum_blue_1'
  | 'mum_yellow_2a'
  | 'mum_red_7'
  | 'mum_aqua_3'
  | 'mum_green_4'
  | 'mum_gold_12'
  // Chennai Lines
  | 'chn_blue_1'
  | 'chn_green_2'
  | 'chn_purple_3';

export interface MetroLine {
  id: MetroLineId;
  cityId?: MetroCityId;
  name: string;
  code: string;
  color: string;
  textColor: string;
  bgClass: string;
  borderClass: string;
  terminals: [string, string];
  lengthKm: number;
  totalStations: number;
  operationalStatus: 'Normal' | 'Minor Delay' | 'Crowded' | 'Maintenance';
  statusMessage?: string;
  trainFrequencyMin: number;
}

export interface MetroStation {
  id: string;
  cityId?: MetroCityId;
  name: string;
  hindiName: string; // Native name (Hindi / Marathi / Tamil)
  lines: MetroLineId[];
  isInterchange: boolean;
  platforms: number;
  gateCount?: number;
  gates?: number;
  hasParking: boolean;
  hasFeederBus: boolean;
  hasAirportCheckIn?: boolean;
  hasWifi: boolean;
  accessible: boolean;
  coordinates: { x: number; y: number }; // For SVG map
  latitude?: number;
  longitude?: number;
}

export interface RouteStop {
  station: MetroStation;
  line: MetroLineId;
  platform: number;
  timeFromStartMin: number;
  distanceKm: number;
  isInterchangePoint?: boolean;
  changeToLine?: MetroLineId;
  walkingTimeMin?: number;
}

export interface RoutePlan {
  origin: MetroStation;
  destination: MetroStation;
  stops: RouteStop[];
  totalStops: number;
  totalDistanceKm: number;
  totalDurationMin: number;
  interchangeCount: number;
  interchanges: {
    station: MetroStation;
    fromLine: MetroLineId;
    toLine: MetroLineId;
    walkTimeMin: number;
    platform: number;
  }[];
  fares: {
    standard: number;
    smartCard: number;
    offPeakStandard: number;
    offPeakSmartCard: number;
    womenCoach: number;
    executive: number;
    isPeakHour: boolean;
    surgeMultiplier: number;
  };
}

export type CoachClass = 'general' | 'women' | 'executive' | 'priority';

export interface SeatInfo {
  id: string;
  coachNumber: number;
  coachClass: CoachClass;
  row: number;
  col: string; // 'A', 'B', 'C', 'D', 'E'
  type: 'window' | 'aisle' | 'middle' | 'priority' | 'standing_bay';
  isAvailable: boolean;
  isReserved: boolean;
  priceModifier: number; // e.g. +0, +15 for executive window
  features: string[];
}

export interface CoachInfo {
  coachNumber: number;
  class: CoachClass;
  title: string;
  capacity: number;
  availableSeats: number;
  crowdLevel: 'Low' | 'Moderate' | 'High' | 'Full';
  amenities: string[];
  seats: SeatInfo[];
}

export interface TicketBooking {
  pnr: string;
  cityId?: MetroCityId;
  cityName?: string;
  bookingTime: string;
  travelDate: string;
  travelTimeSlot: string;
  origin: MetroStation;
  destination: MetroStation;
  routeStops: string[];
  interchanges: string[];
  coachClass: CoachClass;
  coachNumber: number;
  selectedSeats: string[];
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  baseFare: number;
  seatAddonFare: number;
  discount: number;
  taxes: number;
  totalFare: number;
  paymentMethod: 'UPI' | 'SMART_CARD' | 'CARD' | 'WALLET' | 'NET_BANKING';
  paymentStatus: 'SUCCESS' | 'PENDING' | 'REFUNDED';
  qrCodeData: string;
  status: 'ACTIVE' | 'BOARDED' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
  expiresAt: string;
  entryGate?: string;
  exitGate?: string;
  platformNumber: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  preferredCity?: MetroCityId;
  smartCardNumber?: string;
  smartCardBalance: number;
  favouriteSeatType: 'window' | 'aisle' | 'priority' | 'any';
  favouriteCoachClass: CoachClass;
  savedRoutes: {
    id: string;
    name: string;
    originId: string;
    destinationId: string;
  }[];
  seatAlerts: {
    id: string;
    lineId: MetroLineId;
    coachClass: CoachClass;
    seatType: string;
    createdAt: string;
    active: boolean;
  }[];
  isGuest?: boolean;
}

export interface LiveTrainStatus {
  lineId: MetroLineId;
  trainNumber: string;
  currentStationId: string;
  nextStationId: string;
  speedKmh: number;
  etaSeconds: number;
  currentCrowdPercentage: number;
  acTemperatureC: number;
  platform: number;
  directionTo: string;
  delayMin: number;
}
