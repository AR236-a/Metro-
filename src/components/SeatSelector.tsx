import React, { useState, useEffect } from 'react';
import { CoachClass, CoachInfo, RoutePlan, SeatInfo, UserProfile } from '../types/metro';
import { generateTrainCoaches } from '../utils/coachLayout';
import { 
  Armchair, 
  Sparkles, 
  ShieldCheck, 
  Bell, 
  Heart, 
  Check, 
  Info, 
  ArrowRight, 
  Zap, 
  UserCheck, 
  BatteryCharging,
  Wifi,
  Users
} from 'lucide-react';

interface SeatSelectorProps {
  routePlan: RoutePlan;
  initialCoachClass?: CoachClass;
  currentUser: UserProfile | null;
  onProceedToPayment: (
    routePlan: RoutePlan,
    coachClass: CoachClass,
    coachNumber: number,
    selectedSeats: SeatInfo[]
  ) => void;
  onBackToRoute: () => void;
}

export const SeatSelector: React.FC<SeatSelectorProps> = ({
  routePlan,
  initialCoachClass = 'general',
  currentUser,
  onProceedToPayment,
  onBackToRoute,
}) => {
  const [coaches, setCoaches] = useState<CoachInfo[]>([]);
  const [selectedCoachIndex, setSelectedCoachIndex] = useState<number>(0);
  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([]);
  const [alertActive, setAlertActive] = useState<boolean>(false);
  const [alertSuccessMsg, setAlertSuccessMsg] = useState<string>('');

  useEffect(() => {
    const generated = generateTrainCoaches();
    setCoaches(generated);

    // Map initial coach class to coach index
    if (initialCoachClass === 'women') {
      setSelectedCoachIndex(0);
    } else if (initialCoachClass === 'executive') {
      setSelectedCoachIndex(5);
    } else if (initialCoachClass === 'priority') {
      setSelectedCoachIndex(4);
    } else {
      setSelectedCoachIndex(1); // Coach 2
    }
  }, [initialCoachClass]);

  const currentCoach = coaches[selectedCoachIndex] || coaches[0];

  const handleSeatClick = (seat: SeatInfo) => {
    if (!seat.isAvailable) return;

    if (selectedSeats.some((s) => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      // Allow up to 4 seats per booking
      if (selectedSeats.length >= 4) {
        alert('Maximum 4 seats can be selected per single booking.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleSelectMyFavourite = () => {
    if (!currentCoach) return;
    const prefType = currentUser?.favouriteSeatType || 'window';
    const availablePrefSeat = currentCoach.seats.find(
      (s) => s.isAvailable && (prefType === 'any' || s.type === prefType)
    );

    if (availablePrefSeat) {
      setSelectedSeats([availablePrefSeat]);
    } else {
      const firstAvailable = currentCoach.seats.find((s) => s.isAvailable);
      if (firstAvailable) setSelectedSeats([firstAvailable]);
    }
  };

  const handleSetSeatAlert = () => {
    setAlertActive(true);
    setAlertSuccessMsg(
      `Instant Dynamic Alert set! You'll receive real-time push notifications when Window seats open in ${currentCoach.title}.`
    );
    setTimeout(() => {
      setAlertSuccessMsg('');
    }, 4500);
  };

  if (!currentCoach) {
    return <div className="p-8 text-center text-slate-400">Loading Train Coaches Layout...</div>;
  }

  // Calculate Base Fare + Class Addon + Seat Selection Modifiers
  const baseFare = currentCoach.class === 'executive' 
    ? routePlan.fares.executive 
    : currentCoach.class === 'women'
    ? routePlan.fares.womenCoach
    : routePlan.fares.standard;

  const totalSeatAddon = selectedSeats.reduce((acc, s) => acc + s.priceModifier, 0);
  const totalAmount = (baseFare * Math.max(1, selectedSeats.length)) + totalSeatAddon;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <button
                onClick={onBackToRoute}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                ← Back to Journey Summary
              </button>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500">
                {routePlan.origin.name} ➔ {routePlan.destination.name}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Select Coach & Reserve Favourite Seat
            </h2>
          </div>

          {/* Quick Favourite Auto-Select Button */}
          <div className="flex items-center gap-2">
            <button
              id="btn-auto-favourite-seat"
              onClick={handleSelectMyFavourite}
              className="px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-bold transition flex items-center gap-2 shadow-2xs"
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>Auto-Pick My Favourite ({currentUser?.favouriteSeatType || 'Window'})</span>
            </button>

            <button
              id="btn-set-seat-alert"
              onClick={handleSetSeatAlert}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition flex items-center gap-1.5 ${
                alertActive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-bold'
                  : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 shadow-2xs'
              }`}
              title="Set real-time alert for when prime seats become available"
            >
              <Bell className="w-4 h-4 text-amber-500" />
              <span>{alertActive ? 'Alert Active' : 'Seat Alerts'}</span>
            </button>
          </div>
        </div>

        {alertSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{alertSuccessMsg}</span>
          </div>
        )}

        {/* Coach Train Horizontal Selector */}
        <div className="mt-6">
          <div className="text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between">
            <span>Choose Train Coach (Front to Rear):</span>
            <span className="text-[11px] text-slate-400 font-medium">6 Coaches Automated 8-Car Rake</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {coaches.map((coach, idx) => {
              const isSelected = idx === selectedCoachIndex;
              const isWomen = coach.class === 'women';
              const isExec = coach.class === 'executive';
              const isPriority = coach.class === 'priority';

              return (
                <button
                  key={coach.coachNumber}
                  onClick={() => {
                    setSelectedCoachIndex(idx);
                    setSelectedSeats([]);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all relative ${
                    isSelected
                      ? isWomen
                        ? 'bg-pink-50 border-pink-500 text-pink-950 shadow-sm'
                        : isExec
                        ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-sm'
                        : 'bg-indigo-50 border-indigo-600 text-indigo-950 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900">Coach {coach.coachNumber}</span>
                    {isWomen && <ShieldCheck className="w-3.5 h-3.5 text-pink-600" />}
                    {isExec && <Sparkles className="w-3.5 h-3.5 text-amber-600" />}
                    {isPriority && <UserCheck className="w-3.5 h-3.5 text-purple-600" />}
                  </div>

                  <div className="text-[11px] font-semibold truncate text-slate-800">
                    {isWomen ? 'Women Only' : isExec ? 'Executive' : isPriority ? 'Priority' : 'General AC'}
                  </div>

                  <div className="mt-2 text-[10px] flex items-center justify-between text-slate-500">
                    <span>{coach.availableSeats} Open</span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold ${
                      coach.crowdLevel === 'Low' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {coach.crowdLevel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Coach Seat Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Coach Details & Amenities */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Coach Overview
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                Coach {currentCoach.coachNumber} of 6
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mt-1">{currentCoach.title}</h3>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500">Base Class Fare:</span>
                <span className="font-bold text-slate-900">₹{baseFare}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500">Total Capacity:</span>
                <span className="font-bold text-slate-800">{currentCoach.capacity} Passengers</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500">Available Reserved Seats:</span>
                <span className="font-bold text-emerald-700">{currentCoach.availableSeats} Seats</span>
              </div>
            </div>

            {/* Coach Amenities */}
            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-700 mb-2">Coach Amenities:</div>
              <div className="space-y-1.5">
                {currentCoach.amenities.map((amenity, i) => (
                  <div key={i} className="text-xs text-slate-600 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Seat Legend */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
            <div className="text-xs font-bold text-slate-900 mb-3">Seat Map Legend</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-400 flex items-center justify-center text-[10px] text-emerald-700 font-bold">
                  ✓
                </div>
                <span className="text-slate-700">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shadow-2xs">
                  ✓
                </div>
                <span className="text-slate-700">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center text-[10px]">
                  ✕
                </div>
                <span className="text-slate-500">Occupied</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-purple-50 border border-purple-300 text-purple-700 flex items-center justify-center text-[10px]">
                  ★
                </div>
                <span className="text-slate-700">Priority / Bay</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Interactive Coach Seat Layout */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <div>
              <span className="text-xs font-bold text-slate-900">Interior Metro Coach Diagram</span>
              <p className="text-[11px] text-slate-500">
                Click on any seat to select or deselect. Window seats include panoramic Delhi sky views.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-indigo-600">
                {selectedSeats.length} Seat{selectedSeats.length === 1 ? '' : 's'} Chosen
              </span>
            </div>
          </div>

          {/* Coach Cabin Visual Container */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 relative">
            {/* Front Driver Cabin / Gangway Marker */}
            <div className="text-center pb-3 mb-4 border-b border-dashed border-slate-300 text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center justify-center gap-2">
              <span>▲ Inter-Car Gangway / Moving Direction ▲</span>
            </div>

            {/* Coach Window indicators on left & right */}
            <div className="grid grid-cols-5 gap-3 max-w-md mx-auto items-center">
              {/* Column Headers */}
              <div className="text-center text-[11px] font-bold text-indigo-700">Window (A)</div>
              <div className="text-center text-[11px] font-bold text-slate-600">Aisle (B)</div>
              <div className="text-center text-[10px] font-bold text-slate-400">AISLE</div>
              <div className="text-center text-[11px] font-bold text-slate-600">Aisle (C)</div>
              <div className="text-center text-[11px] font-bold text-indigo-700">Window (D)</div>

              {/* Rows */}
              {Array.from({ length: Math.ceil(currentCoach.seats.length / 4) }).map((_, rowIdx) => {
                const rowNum = rowIdx + 1;
                const seatA = currentCoach.seats.find((s) => s.row === rowNum && s.col === 'A');
                const seatB = currentCoach.seats.find((s) => s.row === rowNum && s.col === 'B');
                const seatC = currentCoach.seats.find((s) => s.row === rowNum && s.col === 'C');
                const seatD = currentCoach.seats.find((s) => s.row === rowNum && s.col === 'D');

                return (
                  <React.Fragment key={`row-${rowNum}`}>
                    {/* Seat A */}
                    {seatA && (
                      <SeatButton
                        seat={seatA}
                        isSelected={selectedSeats.some((s) => s.id === seatA.id)}
                        onClick={() => handleSeatClick(seatA)}
                      />
                    )}

                    {/* Seat B */}
                    {seatB && (
                      <SeatButton
                        seat={seatB}
                        isSelected={selectedSeats.some((s) => s.id === seatB.id)}
                        onClick={() => handleSeatClick(seatB)}
                      />
                    )}

                    {/* Walking Aisle */}
                    <div className="text-center text-[10px] font-mono text-slate-400 py-2 select-none font-bold">
                      {rowNum}
                    </div>

                    {/* Seat C */}
                    {seatC && (
                      <SeatButton
                        seat={seatC}
                        isSelected={selectedSeats.some((s) => s.id === seatC.id)}
                        onClick={() => handleSeatClick(seatC)}
                      />
                    )}

                    {/* Seat D */}
                    {seatD && (
                      <SeatButton
                        seat={seatD}
                        isSelected={selectedSeats.some((s) => s.id === seatD.id)}
                        onClick={() => handleSeatClick(seatD)}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Rear Exit Marker */}
            <div className="text-center pt-4 mt-4 border-t border-dashed border-slate-300 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              <span>▼ Coach Exit Doors & Automatic Emergency Brake ▼</span>
            </div>
          </div>

          {/* Bottom Action / Checkout Bar */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">
                Selected ({selectedSeats.length || 1} Passenger{selectedSeats.length > 1 ? 's' : ''}):
              </div>
              <div className="text-lg font-black text-slate-900 flex items-baseline gap-2">
                ₹{totalAmount}
                <span className="text-xs font-normal text-slate-500">
                  {selectedSeats.length > 0
                    ? `(${selectedSeats.map((s) => s.id).join(', ')})`
                    : '(General Seating Auto-Allocated)'}
                </span>
              </div>
            </div>

            <button
              id="btn-confirm-seats-pay"
              onClick={() => {
                const finalSeats = selectedSeats.length > 0 
                  ? selectedSeats 
                  : [currentCoach.seats.find((s) => s.isAvailable) || currentCoach.seats[0]];
                onProceedToPayment(routePlan, currentCoach.class, currentCoach.coachNumber, finalSeats);
              }}
              className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition"
            >
              <span>Proceed to Instant Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SeatButtonProps {
  seat: SeatInfo;
  isSelected: boolean;
  onClick: () => void;
}

const SeatButton: React.FC<SeatButtonProps> = ({ seat, isSelected, onClick }) => {
  const isAvailable = seat.isAvailable;
  const isPriority = seat.type === 'priority';
  const isWindow = seat.type === 'window';

  let btnClasses = 'relative h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all ';

  if (isSelected) {
    btnClasses += 'bg-indigo-600 text-white ring-2 ring-indigo-400 scale-105 shadow-md shadow-indigo-600/30';
  } else if (!isAvailable) {
    btnClasses += 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-50';
  } else if (isPriority) {
    btnClasses += 'bg-purple-50 border border-purple-300 text-purple-800 hover:bg-purple-100 hover:scale-105';
  } else if (isWindow) {
    btnClasses += 'bg-indigo-50/70 border border-indigo-200 text-indigo-800 hover:bg-indigo-100 hover:scale-105 hover:border-indigo-300';
  } else {
    btnClasses += 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:scale-105 shadow-2xs';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!isAvailable}
      className={btnClasses}
      title={`${seat.id} - ${seat.features.join(', ')}`}
    >
      <div className="flex items-center gap-0.5">
        <Armchair className="w-3.5 h-3.5" />
        <span className="text-[11px] font-mono">{seat.row}{seat.col}</span>
      </div>

      {seat.priceModifier > 0 && isAvailable && (
        <span className="text-[8px] text-amber-600 font-semibold leading-none mt-0.5">
          +₹{seat.priceModifier}
        </span>
      )}
    </button>
  );
};
