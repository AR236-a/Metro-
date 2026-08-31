import React, { useState, useEffect } from 'react';
import { getLinesForCity, getStationsForCity, METRO_CITIES, ALL_METRO_CITIES } from '../data/metroCities';
import { CoachClass, MetroCityId, MetroStation, RoutePlan, UserProfile } from '../types/metro';
import { calculateShortestRoute, getLineMetadata, isCurrentPeakHour } from '../utils/routePlanner';
import { 
  ArrowUpDown, 
  Search, 
  MapPin, 
  Clock, 
  Route as RouteIcon, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Armchair, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Navigation,
  CreditCard,
  Building2
} from 'lucide-react';

interface RoutePlannerProps {
  currentUser: UserProfile | null;
  selectedCity: MetroCityId;
  setSelectedCity: (city: MetroCityId) => void;
  onProceedToSeatSelection: (plan: RoutePlan, selectedClass: CoachClass) => void;
  onProceedToDirectCheckout: (plan: RoutePlan, selectedClass: CoachClass) => void;
  onSelectStationOnMap: (stationId: string) => void;
  prefilledOriginId?: string;
  prefilledDestId?: string;
}

// Default popular routes for each city
const CITY_QUICK_ROUTES: Record<MetroCityId, { label: string; orig: string; dst: string }[]> = {
  delhi: [
    { label: 'Rajiv Chowk ➔ Millennium City (Yellow)', orig: 'rajiv-chowk', dst: 'millennium-city-centre' },
    { label: 'New Delhi ➔ Airport T3 Express (Orange)', orig: 'new-delhi', dst: 'igi-airport-t3' },
    { label: 'Kashmere Gate ➔ Botanical Garden (Violet/Magenta)', orig: 'kashmere-gate', dst: 'botanical-garden' },
    { label: 'Hauz Khas ➔ Noida Electronic City (Magenta/Blue)', orig: 'hauz-khas', dst: 'noida-electronic-city' },
  ],
  mumbai: [
    { label: 'Versova ➔ Ghatkopar (Line 1 Blue)', orig: 'mum-versova', dst: 'mum-ghatkopar-metro' },
    { label: 'Andheri ➔ BKC Financial District (Line 3 Aqua)', orig: 'mum-andheri-metro', dst: 'mum-bkc' },
    { label: 'Dahisar East ➔ Gundavali (Line 7 Red)', orig: 'mum-dahisar-east', dst: 'mum-gundavali' },
    { label: 'D.N. Nagar ➔ Dahisar East (Line 2A Yellow)', orig: 'mum-dn-nagar', dst: 'mum-dahisar-east' },
  ],
  chennai: [
    { label: 'Chennai Central ➔ Airport (Blue Corridor)', orig: 'chn-central', dst: 'chn-airport' },
    { label: 'Chennai Central ➔ Koyambedu CMBT (Green Corridor)', orig: 'chn-central', dst: 'chn-koyambedu-cmbt' },
    { label: 'Guindy ➔ Arignar Anna Alandur (Blue/Green)', orig: 'chn-guindy', dst: 'chn-alandur' },
    { label: 'Thousand Lights ➔ St. Thomas Mount', orig: 'chn-thousand-lights', dst: 'chn-st-thomas-mount' },
  ],
};

const CITY_DEFAULT_PAIR: Record<MetroCityId, { orig: string; dst: string }> = {
  delhi: { orig: 'rajiv-chowk', dst: 'millennium-city-centre' },
  mumbai: { orig: 'mum-versova', dst: 'mum-ghatkopar-metro' },
  chennai: { orig: 'chn-central', dst: 'chn-airport' },
};

export const RoutePlanner: React.FC<RoutePlannerProps> = ({
  currentUser,
  selectedCity,
  setSelectedCity,
  onProceedToSeatSelection,
  onProceedToDirectCheckout,
  onSelectStationOnMap,
  prefilledOriginId,
  prefilledDestId,
}) => {
  const cityStations = getStationsForCity(selectedCity);
  const cityLines = getLinesForCity(selectedCity);
  const cityInfo = METRO_CITIES[selectedCity];

  const defaultPair = CITY_DEFAULT_PAIR[selectedCity];
  const [originId, setOriginId] = useState<string>(prefilledOriginId || defaultPair.orig);
  const [destId, setDestId] = useState<string>(prefilledDestId || defaultPair.dst);
  const [originSearch, setOriginSearch] = useState<string>('');
  const [destSearch, setDestSearch] = useState<string>('');
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [selectedClass, setSelectedClass] = useState<CoachClass>(currentUser?.favouriteCoachClass || 'general');
  const [routePlan, setRoutePlan] = useState<RoutePlan | null>(null);
  const [selectedLineFilter, setSelectedLineFilter] = useState<string>('all');

  const isPeak = isCurrentPeakHour();

  // Reset defaults when city changes
  useEffect(() => {
    const pair = CITY_DEFAULT_PAIR[selectedCity];
    setOriginId(pair.orig);
    setDestId(pair.dst);
    setSelectedLineFilter('all');
    setOriginSearch('');
    setDestSearch('');
  }, [selectedCity]);

  useEffect(() => {
    if (prefilledOriginId) setOriginId(prefilledOriginId);
    if (prefilledDestId) setDestId(prefilledDestId);
  }, [prefilledOriginId, prefilledDestId]);

  useEffect(() => {
    if (originId && destId) {
      const plan = calculateShortestRoute(originId, destId);
      setRoutePlan(plan);
    }
  }, [originId, destId, selectedCity]);

  const originStation = cityStations.find((s) => s.id === originId) || cityStations[0];
  const destStation = cityStations.find((s) => s.id === destId) || cityStations[1] || cityStations[0];

  const handleSwapStations = () => {
    const temp = originId;
    setOriginId(destId);
    setDestId(temp);
  };

  const handleQuickRoute = (orig: string, dst: string) => {
    setOriginId(orig);
    setDestId(dst);
  };

  // Filtered station search lists within current city
  const filterStations = (query: string) => {
    const q = query.toLowerCase().trim();
    return cityStations.filter((s) => {
      const matchLine = selectedLineFilter === 'all' || s.lines.includes(selectedLineFilter as any);
      if (!matchLine) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.hindiName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  };

  const originFiltered = filterStations(originSearch);
  const destFiltered = filterStations(destSearch);

  return (
    <div className="space-y-6">
      {/* Route Search Box */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" /> IRCTC Metro Smart Journey Planner
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                {cityInfo.operatorShort} Live Fares
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                {cityInfo.smartCardDiscount}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Select Metro Origin & Destination ({cityInfo.shortName})
            </h1>
          </div>

          {/* Quick Line Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <span className="text-slate-500 text-[11px] whitespace-nowrap mr-1">Filter Line:</span>
            <button
              onClick={() => setSelectedLineFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap ${
                selectedLineFilter === 'all'
                  ? 'bg-slate-900 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              All Lines ({cityStations.length} Stations)
            </button>
            {cityLines.map((line) => (
              <button
                key={line.id}
                onClick={() => setSelectedLineFilter(line.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition whitespace-nowrap flex items-center gap-1 ${
                  selectedLineFilter === line.id
                    ? `${line.bgClass} text-white shadow-sm`
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: line.color }} />
                {line.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Input Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-3 items-center">
          {/* Origin Picker */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Origin Boarding Station
              </span>
              <span className="text-[10px] text-slate-500">{originStation.hindiName}</span>
            </label>

            <div
              onClick={() => setShowOriginDropdown(true)}
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl cursor-pointer flex items-center justify-between transition focus-within:border-emerald-500 shadow-2xs"
            >
              <div className="flex items-center space-x-3 truncate">
                <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="truncate">
                  <div className="text-sm font-bold text-slate-900 truncate">{originStation.name}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span>{originStation.lines.map((l) => getLineMetadata(l, selectedCity).name.split(' ')[0]).join(' • ')}</span>
                    {originStation.isInterchange && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                        Interchange
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {/* Origin Dropdown Modal */}
            {showOriginDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-3 max-h-80 overflow-y-auto">
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={originSearch}
                    onChange={(e) => setOriginSearch(e.target.value)}
                    placeholder={`Type station in ${cityInfo.shortName}...`}
                    autoFocus
                    className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                  {originSearch && (
                    <button
                      onClick={() => setOriginSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {originFiltered.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => {
                        setOriginId(st.id);
                        setShowOriginDropdown(false);
                        setOriginSearch('');
                      }}
                      className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between transition ${
                        st.id === originId
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 font-semibold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          {st.name}
                          <span className="text-[10px] text-slate-500 font-normal">({st.hindiName})</span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {st.lines.map((l) => {
                            const meta = getLineMetadata(l, selectedCity);
                            return (
                              <span
                                key={l}
                                className="text-[9px] px-1.5 py-0.2 rounded font-semibold text-white"
                                style={{ backgroundColor: meta.color }}
                              >
                                {meta.name.split(' ')[0]}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      {st.isInterchange && (
                        <span className="text-[9px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md">
                          Hub
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center pt-4 md:pt-0">
            <button
              id="btn-swap-stations"
              onClick={handleSwapStations}
              className="p-3 bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl text-slate-700 hover:text-indigo-600 transition shadow-xs group"
              title="Swap origin and destination"
            >
              <ArrowUpDown className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" />
            </button>
          </div>

          {/* Destination Picker */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-rose-700">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Destination Exit Station
              </span>
              <span className="text-[10px] text-slate-500">{destStation.hindiName}</span>
            </label>

            <div
              onClick={() => setShowDestDropdown(true)}
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl cursor-pointer flex items-center justify-between transition focus-within:border-rose-500 shadow-2xs"
            >
              <div className="flex items-center space-x-3 truncate">
                <MapPin className="w-5 h-5 text-rose-600 shrink-0" />
                <div className="truncate">
                  <div className="text-sm font-bold text-slate-900 truncate">{destStation.name}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span>{destStation.lines.map((l) => getLineMetadata(l, selectedCity).name.split(' ')[0]).join(' • ')}</span>
                    {destStation.isInterchange && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                        Interchange
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {/* Destination Dropdown Modal */}
            {showDestDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-3 max-h-80 overflow-y-auto">
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={destSearch}
                    onChange={(e) => setDestSearch(e.target.value)}
                    placeholder={`Type destination in ${cityInfo.shortName}...`}
                    autoFocus
                    className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-rose-500"
                  />
                  {destSearch && (
                    <button
                      onClick={() => setDestSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {destFiltered.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => {
                        setDestId(st.id);
                        setShowDestDropdown(false);
                        setDestSearch('');
                      }}
                      className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between transition ${
                        st.id === destId
                          ? 'bg-rose-50 border border-rose-300 text-rose-950 font-semibold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          {st.name}
                          <span className="text-[10px] text-slate-500 font-normal">({st.hindiName})</span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {st.lines.map((l) => {
                            const meta = getLineMetadata(l, selectedCity);
                            return (
                              <span
                                key={l}
                                className="text-[9px] px-1.5 py-0.2 rounded font-semibold text-white"
                                style={{ backgroundColor: meta.color }}
                              >
                                {meta.name.split(' ')[0]}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      {st.isInterchange && (
                        <span className="text-[9px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md">
                          Hub
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Popular Commuter Routes for Selected City */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Popular {cityInfo.shortName} Routes:
          </span>
          {(CITY_QUICK_ROUTES[selectedCity] || []).map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickRoute(item.orig, item.dst)}
              className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs text-slate-700 hover:text-indigo-700 whitespace-nowrap transition"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Route Journey Summary & Fare Card */}
      {routePlan && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Route Details (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Metrics Bar */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" /> Total Time
                </div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {routePlan.totalDurationMin} mins
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <RouteIcon className="w-3.5 h-3.5 text-blue-600" /> Total Distance
                </div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {routePlan.totalDistanceKm} km
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Stations
                </div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {routePlan.totalStops} stops
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-600" /> Interchanges
                </div>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {routePlan.interchangeCount === 0 ? 'Direct Route' : `${routePlan.interchangeCount} Transfer(s)`}
                </div>
              </div>
            </div>

            {/* Turn-by-Turn Line Stops */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <RouteIcon className="w-4 h-4 text-indigo-600" /> Step-by-Step Transit Route
                </h3>
                <span className="text-xs text-slate-500">
                  {routePlan.origin.name} ➔ {routePlan.destination.name}
                </span>
              </div>

              <div className="space-y-3 pt-2">
                {routePlan.stops.map((stop, idx) => {
                  const lineMeta = getLineMetadata(stop.line, selectedCity);
                  const isOrigin = idx === 0;
                  const isDest = idx === routePlan.stops.length - 1;

                  return (
                    <div
                      key={`${stop.station.id}-${idx}`}
                      className={`p-3.5 rounded-2xl border transition relative flex items-center justify-between ${
                        isOrigin
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : isDest
                          ? 'bg-rose-50/70 border-rose-200'
                          : stop.isInterchangePoint
                          ? 'bg-amber-50/70 border-amber-200'
                          : 'bg-slate-50/60 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: lineMeta.color }}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {stop.station.name}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              ({stop.station.hindiName})
                            </span>
                            {isOrigin && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-100 text-emerald-800 font-bold rounded">
                                START
                              </span>
                            )}
                            {isDest && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-rose-100 text-rose-800 font-bold rounded">
                                DESTINATION
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span
                              className="font-semibold"
                              style={{ color: lineMeta.color }}
                            >
                              {lineMeta.name}
                            </span>
                            <span>• {stop.distanceKm} km</span>
                            <span>• ~{stop.timeFromStartMin} min</span>
                          </div>
                        </div>
                      </div>

                      {stop.isInterchangePoint && stop.changeToLine && (
                        <div className="text-right">
                          <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md font-bold flex items-center gap-1">
                            Switch to {getLineMetadata(stop.changeToLine, selectedCity).name.split(' ')[0]} Line
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            Platform 2 ({stop.walkingTimeMin || 4} min walk)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Fare Slabs & Instant Booking (Right Column) */}
          <div className="space-y-6">
            {/* Fare Matrix Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 block">
                    Dynamic Fare Calculator
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-base">Travel Classes & Fares</h3>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    isPeak ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {isPeak ? 'Peak Fare' : 'Off-Peak Fare'}
                  </span>
                </div>
              </div>

              {/* Class Selection Radio Tiles */}
              <div className="space-y-2.5">
                {/* General AC */}
                <div
                  onClick={() => setSelectedClass('general')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                    selectedClass === 'general'
                      ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20'
                      : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                      <RouteIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">General AC Class</div>
                      <div className="text-[11px] text-slate-500">Standard air-conditioned coaches</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900">₹{routePlan.fares.standard}</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">
                      Card: ₹{routePlan.fares.smartCard}
                    </div>
                  </div>
                </div>

                {/* Reserved Women Coach */}
                <div
                  onClick={() => setSelectedClass('women')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                    selectedClass === 'women'
                      ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/20'
                      : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Reserved Women Coach</div>
                      <div className="text-[11px] text-slate-500">Coach 1 • Dedicated Security</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900">₹{routePlan.fares.womenCoach}</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">
                      Card: ₹{routePlan.fares.smartCard}
                    </div>
                  </div>
                </div>

                {/* Executive Chair Car */}
                <div
                  onClick={() => setSelectedClass('executive')}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                    selectedClass === 'executive'
                      ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-500/20'
                      : 'bg-slate-50 hover:bg-slate-100/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                      <Armchair className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Executive Chair Car</div>
                      <div className="text-[11px] text-slate-500">Recliner • USB • Priority Gate</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900">₹{routePlan.fares.executive}</div>
                    <div className="text-[10px] text-amber-700 font-semibold">Premium Recliner</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2.5">
                <button
                  id="btn-proceed-seat-picker"
                  onClick={() => onProceedToSeatSelection(routePlan, selectedClass)}
                  className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition"
                >
                  <Armchair className="w-4 h-4" /> Select Coach & Seat
                </button>

                <button
                  id="btn-direct-buy-ticket"
                  onClick={() => onProceedToDirectCheckout(routePlan, selectedClass)}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-semibold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4 text-slate-600" /> Instant QR Pass (No Seat Pick)
                </button>
              </div>

              {/* Smart Card Discount Note */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">{cityInfo.smartCardName} Offer:</span> {cityInfo.smartCardDiscount}. 
                  Scan directly at AFC gates.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
