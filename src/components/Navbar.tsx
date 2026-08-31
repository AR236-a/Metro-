import React from 'react';
import { MetroCityId, UserProfile } from '../types/metro';
import { METRO_CITIES, ALL_METRO_CITIES } from '../data/metroCities';
import { isCurrentPeakHour } from '../utils/routePlanner';
import { 
  Train, 
  Wifi, 
  WifiOff, 
  CreditCard, 
  User, 
  Map as MapIcon, 
  QrCode, 
  Activity, 
  Armchair, 
  PlusCircle,
  Building2,
  Sparkles
} from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile | null;
  selectedCity: MetroCityId;
  setSelectedCity: (city: MetroCityId) => void;
  activeTab: 'book' | 'map' | 'seats' | 'live' | 'wallet' | 'card';
  setActiveTab: (tab: 'book' | 'map' | 'seats' | 'live' | 'wallet' | 'card') => void;
  onOpenLogin: () => void;
  onOpenCardTopup: () => void;
  offlineMode: boolean;
  setOfflineMode: (val: boolean) => void;
  activeTicketCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  selectedCity,
  setSelectedCity,
  activeTab,
  setActiveTab,
  onOpenLogin,
  onOpenCardTopup,
  offlineMode,
  setOfflineMode,
  activeTicketCount,
}) => {
  const isPeak = isCurrentPeakHour();
  const cityInfo = METRO_CITIES[selectedCity];

  // Dynamic status messages per city
  const cityTicker = {
    delhi: 'DMRC Yellow, Blue, Pink & Magenta lines operating at 100% capacity • Peak rush management active at Rajiv Chowk & Kashmere Gate',
    mumbai: 'MMMOCL Line 1 (Versova-Ghatkopar), Line 2A & Line 7 operating smoothly • Aqua Underground Line 3 high frequency at BKC & Airport',
    chennai: 'CMRL Corridor 1 (Wimco Nagar - Airport) & Corridor 2 running at 4 min intervals • 20% flat discount on QR & Singara Chennai card active',
  }[selectedCity];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-xs">
      {/* Top IRCTC Metro National Ticker */}
      <div className="bg-slate-900 text-white text-[11px] py-1.5 px-4 font-medium flex items-center justify-between">
        <div className="flex items-center space-x-3 overflow-hidden">
          <span className="flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider shrink-0 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            IRCTC Metro Rail Connect
          </span>
          <span className="truncate text-slate-300 text-xs">
            {cityInfo.operatorShort}: {cityTicker}
          </span>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
            isPeak ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
          }`}>
            {isPeak ? '⚡ Peak Rush Hours (Standard Fare)' : '🟢 Off-Peak Discount Active (-10% to -20%)'}
          </span>

          <button
            id="btn-toggle-offline"
            onClick={() => setOfflineMode(!offlineMode)}
            className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded transition font-medium ${
              offlineMode ? 'bg-rose-600 text-white font-bold' : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
            title="Toggle offline pass simulation"
          >
            {offlineMode ? <WifiOff className="w-3 h-3 text-white" /> : <Wifi className="w-3 h-3 text-emerald-300" />}
            <span>{offlineMode ? 'Offline Mode' : 'Online'}</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('book')}
            className="flex items-center space-x-3 cursor-pointer select-none group shrink-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-700 via-blue-600 to-indigo-800 p-0.5 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
                <Train className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-tight text-slate-900">IRCTC Metro</span>
                <span className="text-[10px] px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/80 rounded font-bold uppercase tracking-wider">
                  Official
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                National Metro Ticketing • Delhi • Mumbai • Chennai
              </p>
            </div>
          </div>

          {/* Metro City Switcher Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs">
            {ALL_METRO_CITIES.map((city) => {
              const isSelected = selectedCity === city.id;
              return (
                <button
                  key={city.id}
                  id={`btn-city-${city.id}`}
                  onClick={() => setSelectedCity(city.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${
                    city.id === 'delhi' ? 'bg-red-500' : city.id === 'mumbai' ? 'bg-blue-600' : 'bg-emerald-600'
                  }`} />
                  <span className="hidden sm:inline">{city.name.split(' ')[0]}</span>
                  <span className="sm:hidden">{city.name.split(' ')[0].substring(0, 3)}</span>
                  <span className="text-[10px] px-1 rounded bg-slate-100 text-slate-500 hidden md:inline">
                    {city.operatorShort}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/80">
            <button
              id="nav-book"
              onClick={() => setActiveTab('book')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'book'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Train className="w-3.5 h-3.5" /> Book Ticket
            </button>

            <button
              id="nav-map"
              onClick={() => setActiveTab('map')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'map'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Route Map
            </button>

            <button
              id="nav-seats"
              onClick={() => setActiveTab('seats')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'seats'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Armchair className="w-3.5 h-3.5" /> Select Seat
            </button>

            <button
              id="nav-live"
              onClick={() => setActiveTab('live')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'live'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-600" /> Live & PNR
            </button>

            <button
              id="nav-wallet"
              onClick={() => setActiveTab('wallet')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 relative ${
                activeTab === 'wallet'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" /> Offline Passes
              {activeTicketCount > 0 && (
                <span className="w-4 h-4 bg-emerald-600 text-white font-bold text-[9px] rounded-full flex items-center justify-center">
                  {activeTicketCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action Widgets */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Smart Card Balance Pill */}
            {currentUser && (
              <div 
                onClick={onOpenCardTopup}
                className="hidden sm:flex items-center space-x-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 hover:border-amber-400/60 px-3 py-1.5 rounded-2xl cursor-pointer transition shadow-xs"
                title={`Click to recharge ${cityInfo.smartCardName}`}
              >
                <CreditCard className="w-4 h-4 text-amber-600" />
                <div className="text-left">
                  <div className="text-[10px] text-slate-500 leading-none truncate max-w-[85px]">{cityInfo.operatorShort} Card</div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                    ₹{currentUser.smartCardBalance.toFixed(2)}
                    <PlusCircle className="w-3 h-3 text-amber-600" />
                  </div>
                </div>
              </div>
            )}

            {/* Profile / Login Trigger */}
            <button
              id="btn-navbar-profile"
              onClick={onOpenLogin}
              className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 px-3 py-1.5 rounded-2xl transition"
            >
              <div className="w-7 h-7 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left hidden md:block">
                <div className="text-xs font-semibold text-slate-800 max-w-[90px] truncate">
                  {currentUser ? currentUser.name : 'Sign In'}
                </div>
                <div className="text-[10px] text-slate-500">
                  {currentUser ? (currentUser.isGuest ? 'Guest' : 'Verified') : 'Passenger'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 space-x-1.5 border-t border-slate-200 no-scrollbar">
          <button
            onClick={() => setActiveTab('book')}
            className={`px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium transition ${
              activeTab === 'book' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Book Ticket
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium transition ${
              activeTab === 'map' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Route Map
          </button>
          <button
            onClick={() => setActiveTab('seats')}
            className={`px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium transition ${
              activeTab === 'seats' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Seat Picker
          </button>
          <button
            onClick={() => setActiveTab('live')}
            className={`px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium transition ${
              activeTab === 'live' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Live & PNR
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium transition ${
              activeTab === 'wallet' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Offline Pass ({activeTicketCount})
          </button>
          <button
            onClick={() => onOpenCardTopup()}
            className="px-3 py-1 rounded-xl text-xs whitespace-nowrap font-medium bg-amber-50 text-amber-800 border border-amber-200"
          >
            {cityInfo.operatorShort} Card: ₹{currentUser?.smartCardBalance.toFixed(0) || '0'}
          </button>
        </div>
      </div>
    </header>
  );
};
