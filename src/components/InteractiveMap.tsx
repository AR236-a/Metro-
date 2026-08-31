import React, { useState, useRef, useEffect } from 'react';
import { 
  getLinesForCity, 
  getStationsForCity, 
  getOrderedStationsForCity,
  METRO_CITIES,
  ALL_METRO_CITIES
} from '../data/metroCities';
import { MetroCityId, MetroLineId, MetroStation } from '../types/metro';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  MapPin, 
  Navigation, 
  Search, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Info,
  Maximize2
} from 'lucide-react';

interface InteractiveMapProps {
  selectedCity: MetroCityId;
  setSelectedCity: (city: MetroCityId) => void;
  onSelectOrigin: (stationId: string) => void;
  onSelectDest: (stationId: string) => void;
  initialSelectedStationId?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  selectedCity,
  setSelectedCity,
  onSelectOrigin,
  onSelectDest,
  initialSelectedStationId,
}) => {
  const cityLines = getLinesForCity(selectedCity);
  const cityStations = getStationsForCity(selectedCity);
  const orderedStations = getOrderedStationsForCity(selectedCity);
  const cityInfo = METRO_CITIES[selectedCity];

  const [activeLineFilter, setActiveLineFilter] = useState<string>('all');
  const [selectedStation, setSelectedStation] = useState<MetroStation | null>(null);
  const [hoveredStation, setHoveredStation] = useState<MetroStation | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Pan and Zoom
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    // Reset view and selected station when city changes
    handleResetView();
    setActiveLineFilter('all');
    setSelectedStation(cityStations[0] || null);
  }, [selectedCity]);

  useEffect(() => {
    if (initialSelectedStationId) {
      const match = cityStations.find((s) => s.id === initialSelectedStationId);
      if (match) setSelectedStation(match);
    } else if (cityStations.length > 0 && !selectedStation) {
      setSelectedStation(cityStations[0]);
    }
  }, [initialSelectedStationId, cityStations]);

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(2.5, Math.max(0.6, prev + delta)));
  };

  const handleResetView = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const filteredStations = cityStations.filter((s) => {
    const matchLine = activeLineFilter === 'all' || s.lines.includes(activeLineFilter as any);
    if (!matchLine) return false;
    if (!searchQuery) return true;
    return (
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.hindiName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Calculate SVG ViewBox dimensions based on city
  const viewBoxDims = selectedCity === 'delhi' 
    ? { width: 1050, height: 950, minX: 10, minY: 10 }
    : selectedCity === 'mumbai'
    ? { width: 1100, height: 750, minX: 10, minY: 10 }
    : { width: 800, height: 850, minX: 10, minY: 10 };

  return (
    <div className="space-y-6">
      {/* Map Control Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" /> High-Definition Schematic Transit Network
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                {cityInfo.operatorShort} Map
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Interactive {cityInfo.name} Network Map
            </h2>
          </div>

          {/* Quick Line Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <button
              onClick={() => setActiveLineFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                activeLineFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              All Lines (Network)
            </button>
            {cityLines.map((line) => (
              <button
                key={line.id}
                onClick={() => setActiveLineFilter(line.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                  activeLineFilter === line.id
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

        {/* Search and Zoom Controls */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search station in ${cityInfo.shortName}...`}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleZoom(0.2)}
              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 transition"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom(-0.2)}
              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetView}
              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 transition"
              title="Reset View"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-500 font-mono px-2">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive SVG Canvas + Station Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Canvas Map */}
        <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-4 shadow-sm relative overflow-hidden h-[600px]">
          <div
            className="w-full h-full cursor-grab active:cursor-grabbing relative overflow-hidden select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ touchAction: 'none' }}
          >
            <svg
              ref={svgRef}
              viewBox={`${viewBoxDims.minX} ${viewBoxDims.minY} ${viewBoxDims.width} ${viewBoxDims.height}`}
              className="w-full h-full transition-transform duration-75"
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
                transformOrigin: 'center center',
              }}
            >
              {/* Background Grid Lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                </pattern>
                {/* Glow Filter for Lines */}
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Render Network Polyline Tracks */}
              {cityLines.map((line) => {
                const isLineActive = activeLineFilter === 'all' || activeLineFilter === line.id;
                const stationIds = orderedStations[line.id] || [];
                const points = stationIds
                  .map((id) => cityStations.find((s) => s.id === id))
                  .filter(Boolean) as MetroStation[];

                if (points.length < 2) return null;

                const pathData = points.reduce((acc, curr, idx) => {
                  return `${acc} ${idx === 0 ? 'M' : 'L'} ${curr.coordinates.x} ${curr.coordinates.y}`;
                }, '');

                return (
                  <g key={`track-${line.id}`}>
                    {/* Shadow track */}
                    <path
                      d={pathData}
                      fill="none"
                      stroke="#020617"
                      strokeWidth={isLineActive ? 8 : 4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isLineActive ? 0.9 : 0.2}
                    />
                    {/* Colored track */}
                    <path
                      d={pathData}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={isLineActive ? 4.5 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isLineActive ? 0.95 : 0.25}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}

              {/* Render Stations as SVG Circles */}
              {filteredStations.map((station) => {
                const isSelected = selectedStation?.id === station.id;
                const isHovered = hoveredStation?.id === station.id;
                const primaryLine = cityLines.find((l) => l.id === station.lines[0]) || cityLines[0];

                return (
                  <g
                    key={`st-node-${station.id}`}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedStation(station);
                    }}
                    onMouseEnter={() => setHoveredStation(station)}
                    onMouseLeave={() => setHoveredStation(null)}
                  >
                    {/* Pulsing ring for selected station */}
                    {isSelected && (
                      <circle
                        cx={station.coordinates.x}
                        cy={station.coordinates.y}
                        r="12"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="3"
                        className="animate-ping"
                      />
                    )}

                    {/* Outer Ring */}
                    <circle
                      cx={station.coordinates.x}
                      cy={station.coordinates.y}
                      r={station.isInterchange ? 6.5 : 4.5}
                      fill={station.isInterchange ? '#ffffff' : '#090d16'}
                      stroke={isSelected ? '#f59e0b' : isHovered ? '#ffffff' : primaryLine?.color || '#3b82f6'}
                      strokeWidth={station.isInterchange ? 3 : 2}
                      className="transition-all duration-150"
                    />

                    {/* Station Name Label */}
                    <text
                      x={station.coordinates.x}
                      y={station.coordinates.y - (station.isInterchange ? 10 : 8)}
                      textAnchor="middle"
                      fill={isSelected ? '#f59e0b' : '#cbd5e1'}
                      fontSize={station.isInterchange ? 10.5 : 8.5}
                      fontWeight={station.isInterchange || isSelected ? '700' : '500'}
                      className="select-none pointer-events-none drop-shadow-md"
                    >
                      {station.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* In-canvas Mini Map Legend */}
            <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3 text-white text-[11px] space-y-1.5 shadow-lg max-w-xs pointer-events-none">
              <div className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-400" /> Map Navigation Guide
              </div>
              <div className="text-slate-400 text-[10px]">
                Click & drag to pan canvas. Click any station node to view live details and set trip routes.
              </div>
            </div>
          </div>
        </div>

        {/* Selected Station Detail Sidebar */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6 flex flex-col justify-between">
          {selectedStation ? (
            <div className="space-y-5">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 block">
                  Station Telemetry & Hub Info
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {selectedStation.name}
                </h3>
                <p className="text-sm font-semibold text-slate-500">
                  {selectedStation.hindiName}
                </p>
              </div>

              {/* Lines passing through */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">Metro Lines at this Station:</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStation.lines.map((lId) => {
                    const line = cityLines.find((l) => l.id === lId);
                    if (!line) return null;
                    return (
                      <span
                        key={lId}
                        className="px-2.5 py-1 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-2xs"
                        style={{ backgroundColor: line.color }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        {line.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Station Amenities Grid */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">Facilities & Gates:</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Gates</span>
                    <span className="font-bold text-slate-800">
                      {selectedStation.gates ? `${selectedStation.gates} Entry/Exit Gates` : 'Gates 1 to 4'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Parking & Feeder</span>
                    <span className="font-bold text-slate-800">
                      {selectedStation.hasParking ? 'Available (Paid)' : 'Street Parking'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Interchange Hub</span>
                    <span className="font-bold text-slate-800">
                      {selectedStation.isInterchange ? 'Major Transfer Node' : 'Standard Station'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Accessibility</span>
                    <span className="font-bold text-emerald-700">Divyangjan Ready</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Set Origin / Set Destination */}
              <div className="pt-2 space-y-2.5">
                <button
                  id="btn-map-set-origin"
                  onClick={() => onSelectOrigin(selectedStation.id)}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
                >
                  <MapPin className="w-4 h-4" /> Set as Origin Boarding Station
                </button>

                <button
                  id="btn-map-set-dest"
                  onClick={() => onSelectDest(selectedStation.id)}
                  className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition"
                >
                  <Navigation className="w-4 h-4" /> Set as Destination Exit Station
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 space-y-3">
              <MapPin className="w-8 h-8 mx-auto text-slate-300" />
              <div className="text-sm font-semibold">Select a station from the map</div>
            </div>
          )}

          {/* City Switcher prompt */}
          <div className="pt-4 border-t border-slate-100">
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Current Network:</span>
              <span className="font-bold text-indigo-600">{cityInfo.name}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
