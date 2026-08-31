import React, { useState, useEffect } from 'react';
import { getLinesForCity, getStationsForCity, METRO_CITIES } from '../data/metroCities';
import { LiveTrainStatus, MetroCityId, MetroLineId, TicketBooking } from '../types/metro';
import { getStoredBookings } from '../utils/storage';
import { 
  Activity, 
  Search, 
  Train, 
  MapPin, 
  Clock, 
  Thermometer, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  ShieldAlert, 
  Navigation,
  RefreshCw,
  Building2
} from 'lucide-react';

interface LiveTrackingProps {
  selectedCity: MetroCityId;
  setSelectedCity: (city: MetroCityId) => void;
  initialPnr?: string;
  onSelectBookingForPass: (booking: TicketBooking) => void;
}

export const LiveTracking: React.FC<LiveTrackingProps> = ({
  selectedCity,
  setSelectedCity,
  initialPnr,
  onSelectBookingForPass,
}) => {
  const cityLines = getLinesForCity(selectedCity);
  const cityStations = getStationsForCity(selectedCity);
  const cityInfo = METRO_CITIES[selectedCity];

  const [pnrSearch, setPnrSearch] = useState<string>(initialPnr || '');
  const [selectedBooking, setSelectedBooking] = useState<TicketBooking | null>(null);
  const [selectedLine, setSelectedLine] = useState<MetroLineId>(cityLines[0]?.id || 'yellow');
  const [allBookings, setAllBookings] = useState<TicketBooking[]>([]);

  // Telemetry simulation per city
  const [telemetry, setTelemetry] = useState<LiveTrainStatus>({
    lineId: cityLines[0]?.id || 'yellow',
    trainNumber: selectedCity === 'delhi' ? 'DMRC-Y8842' : selectedCity === 'mumbai' ? 'MUM-L1-402' : 'CMRL-B201',
    currentStationId: cityStations[0]?.id || 'rajiv-chowk',
    nextStationId: cityStations[1]?.id || 'patel-chowk',
    speedKmh: 48,
    etaSeconds: 75,
    currentCrowdPercentage: 62,
    acTemperatureC: 22.4,
    platform: 2,
    directionTo: cityStations[cityStations.length - 1]?.name || 'Terminal',
    delayMin: 0,
  });

  const [pnrNotFound, setPnrNotFound] = useState(false);

  // Update telemetry default stations when city changes
  useEffect(() => {
    const lines = getLinesForCity(selectedCity);
    const stations = getStationsForCity(selectedCity);
    if (lines.length > 0) {
      setSelectedLine(lines[0].id);
      setTelemetry((prev) => ({
        ...prev,
        lineId: lines[0].id,
        trainNumber: selectedCity === 'delhi' ? 'DMRC-Y8842' : selectedCity === 'mumbai' ? 'MUM-L1-402' : 'CMRL-B201',
        currentStationId: stations[0]?.id || '',
        nextStationId: stations[1]?.id || '',
        directionTo: stations[stations.length - 1]?.name || 'Terminal',
      }));
    }
  }, [selectedCity]);

  useEffect(() => {
    const stored = getStoredBookings();
    setAllBookings(stored);

    if (initialPnr) {
      const match = stored.find((b) => b.pnr.toUpperCase() === initialPnr.toUpperCase());
      if (match) {
        setSelectedBooking(match);
        setPnrSearch(match.pnr);
      }
    } else if (stored.length > 0) {
      setSelectedBooking(stored[0]);
      setPnrSearch(stored[0].pnr);
    }
  }, [initialPnr]);

  // Live simulation tick timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        const nextEta = prev.etaSeconds > 5 ? prev.etaSeconds - 3 : 110;
        const nextSpeed = Math.floor(35 + Math.random() * 25);
        return {
          ...prev,
          speedKmh: nextSpeed,
          etaSeconds: nextEta,
          currentCrowdPercentage: Math.min(92, Math.max(35, prev.currentCrowdPercentage + (Math.random() > 0.5 ? 2 : -2))),
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const handleSearchPnr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pnrSearch.trim()) return;

    const match = allBookings.find(
      (b) => b.pnr.toUpperCase() === pnrSearch.trim().toUpperCase()
    );

    if (match) {
      setSelectedBooking(match);
      setPnrNotFound(false);
    } else {
      setPnrNotFound(true);
    }
  };

  const activeLineMeta = cityLines.find((l) => l.id === selectedLine) || cityLines[0];
  const currStationObj = cityStations.find((s) => s.id === telemetry.currentStationId) || cityStations[0];
  const nextStationObj = cityStations.find((s) => s.id === telemetry.nextStationId) || cityStations[1] || cityStations[0];

  return (
    <div className="space-y-6">
      {/* Live Radar Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 animate-pulse" /> Live Telemetry & PNR Tracking
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                {cityInfo.operatorShort} Operations Center
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Live Metro Fleet & PNR Status ({cityInfo.shortName})
            </h2>
          </div>

          {/* Line Selector Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {cityLines.map((line) => (
              <button
                key={line.id}
                onClick={() => setSelectedLine(line.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                  selectedLine === line.id
                    ? `${line.bgClass} text-white shadow-sm`
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: line.color }} />
                {line.name}
              </button>
            ))}
          </div>
        </div>

        {/* PNR Tracker Form */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <form onSubmit={handleSearchPnr} className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pnrSearch}
                onChange={(e) => setPnrSearch(e.target.value.toUpperCase())}
                placeholder="Enter 10-digit PNR (e.g. DMRC-7492-X, MUM-8821-P, CMRL-3104-Q)..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5"
            >
              <Activity className="w-4 h-4" /> Track PNR
            </button>
          </form>

          {pnrNotFound && (
            <div className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> No active booking found with PNR {pnrSearch}. Please check the code or book a new ticket.
            </div>
          )}
        </div>
      </div>

      {/* PNR Ticket Status Banner if Found */}
      {selectedBooking && (
        <div className="bg-indigo-900 text-white border border-indigo-800 rounded-3xl p-6 shadow-md relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-white/20 rounded-md">
                Confirmed Ticket Status
              </span>
              <h3 className="text-xl font-bold mt-1 flex items-center gap-2">
                PNR: <span className="font-mono text-amber-400">{selectedBooking.pnr}</span>
              </h3>
              <p className="text-xs text-indigo-200 mt-0.5">
                {selectedBooking.origin.name} ➔ {selectedBooking.destination.name} • Coach {selectedBooking.coachNumber} ({selectedBooking.coachClass})
              </p>
            </div>

            <button
              onClick={() => onSelectBookingForPass(selectedBooking)}
              className="px-4 py-2 bg-white text-indigo-900 hover:bg-indigo-50 rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5 shrink-0"
            >
              View AFC QR Pass <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Live Train Telemetry Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Train ID & Direction */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5 text-indigo-600 font-bold">
              <Train className="w-4 h-4" /> Active Rake
            </span>
            <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-700">
              {telemetry.trainNumber}
            </span>
          </div>
          <div className="text-lg font-black text-slate-900">
            {currStationObj?.name || 'Central Terminal'}
          </div>
          <div className="text-xs text-slate-500">
            Bound for: <span className="font-bold text-slate-700">{telemetry.directionTo}</span>
          </div>
        </div>

        {/* Metric 2: Speed & ETA */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
              <Clock className="w-4 h-4" /> Next Station ETA
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              On Schedule
            </span>
          </div>
          <div className="text-lg font-black text-slate-900">
            {telemetry.etaSeconds} sec (~{Math.ceil(telemetry.etaSeconds / 60)} min)
          </div>
          <div className="text-xs text-slate-500">
            Current Speed: <span className="font-bold text-slate-700">{telemetry.speedKmh} km/h</span>
          </div>
        </div>

        {/* Metric 3: Crowd Density */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5 text-amber-600 font-bold">
              <Users className="w-4 h-4" /> Coach Occupancy
            </span>
            <span className="text-[11px] font-bold font-mono text-amber-700">
              {telemetry.currentCrowdPercentage}%
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                telemetry.currentCrowdPercentage > 80
                  ? 'bg-rose-500'
                  : telemetry.currentCrowdPercentage > 60
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${telemetry.currentCrowdPercentage}%` }}
            />
          </div>
          <div className="text-xs text-slate-500">
            {telemetry.currentCrowdPercentage > 75 ? 'Heavy Rush • Standing Room' : 'Moderate • Seats Available'}
          </div>
        </div>

        {/* Metric 4: Climate & AC */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5 text-blue-600 font-bold">
              <Thermometer className="w-4 h-4" /> Cabin Climate
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
              Optimal
            </span>
          </div>
          <div className="text-lg font-black text-slate-900">
            {telemetry.acTemperatureC}°C (AC Auto)
          </div>
          <div className="text-xs text-slate-500">
            Platform: <span className="font-bold text-slate-700">Platform {telemetry.platform}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
