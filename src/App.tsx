import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { RoutePlanner } from './components/RoutePlanner';
import { InteractiveMap } from './components/InteractiveMap';
import { SeatSelector } from './components/SeatSelector';
import { PaymentModal } from './components/PaymentModal';
import { TicketPassModal } from './components/TicketPassModal';
import { LiveTracking } from './components/LiveTracking';
import { OfflineWallet } from './components/OfflineWallet';
import { LoginModal } from './components/LoginModal';
import { SmartCardTopup } from './components/SmartCardTopup';
import { CoachClass, MetroCityId, RoutePlan, SeatInfo, TicketBooking, UserProfile } from './types/metro';
import { METRO_CITIES, ALL_METRO_CITIES } from './data/metroCities';
import { calculateShortestRoute } from './utils/routePlanner';
import { getStoredBookings, getStoredUser, saveStoredUser, DEFAULT_USER } from './utils/storage';
import { Train, ShieldCheck, Heart, Sparkles, Building2, MapPin } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [selectedCity, setSelectedCity] = useState<MetroCityId>('delhi');
  const [activeTab, setActiveTab] = useState<'book' | 'map' | 'seats' | 'live' | 'wallet' | 'card'>('book');
  const [activeRoutePlan, setActiveRoutePlan] = useState<RoutePlan | null>(null);
  const [selectedCoachClass, setSelectedCoachClass] = useState<CoachClass>('general');
  const [selectedCoachNumber, setSelectedCoachNumber] = useState<number>(2);
  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([]);
  
  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isPassModalOpen, setIsPassModalOpen] = useState<boolean>(false);
  const [isCardTopupOpen, setIsCardTopupOpen] = useState<boolean>(false);
  const [activePassBooking, setActivePassBooking] = useState<TicketBooking | null>(null);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);

  // Map station presets
  const [mapOriginId, setMapOriginId] = useState<string>('rajiv-chowk');
  const [mapDestId, setMapDestId] = useState<string>('millennium-city-centre');

  const [activeBookings, setActiveBookings] = useState<TicketBooking[]>([]);

  // Initialize on mount
  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setCurrentUser(user);
      if (user.preferredCity) {
        setSelectedCity(user.preferredCity);
      }
    } else {
      // First time visitor prompt login
      setIsLoginModalOpen(true);
    }

    const bookings = getStoredBookings();
    setActiveBookings(bookings);
    if (bookings.length > 0) {
      setActivePassBooking(bookings[0]);
    }

    // Default route plan based on city
    const initialPlan = calculateShortestRoute('rajiv-chowk', 'millennium-city-centre');
    setActiveRoutePlan(initialPlan);
  }, []);

  const handleCityChange = (newCity: MetroCityId) => {
    setSelectedCity(newCity);
    if (currentUser) {
      const updated = { ...currentUser, preferredCity: newCity };
      setCurrentUser(updated);
      saveStoredUser(updated);
    }

    // Set appropriate map defaults for the newly selected city
    if (newCity === 'delhi') {
      setMapOriginId('rajiv-chowk');
      setMapDestId('millennium-city-centre');
    } else if (newCity === 'mumbai') {
      setMapOriginId('mum-versova');
      setMapDestId('mum-ghatkopar-metro');
    } else if (newCity === 'chennai') {
      setMapOriginId('chn-central');
      setMapDestId('chn-airport');
    }
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setIsLoginModalOpen(false);
    if (user.preferredCity) {
      setSelectedCity(user.preferredCity);
    }
    setSelectedCoachClass(user.favouriteCoachClass || 'general');
  };

  const handleProceedToSeatSelection = (plan: RoutePlan, coachClass: CoachClass) => {
    setActiveRoutePlan(plan);
    setSelectedCoachClass(coachClass);
    setActiveTab('seats');
  };

  const handleProceedToDirectCheckout = (plan: RoutePlan, coachClass: CoachClass) => {
    setActiveRoutePlan(plan);
    setSelectedCoachClass(coachClass);
    setSelectedCoachNumber(coachClass === 'women' ? 1 : coachClass === 'executive' ? 6 : 2);
    setSelectedSeats([]);
    setIsPaymentModalOpen(true);
  };

  const handleSeatSelectorCheckout = (
    plan: RoutePlan,
    coachClass: CoachClass,
    coachNumber: number,
    seats: SeatInfo[]
  ) => {
    setActiveRoutePlan(plan);
    setSelectedCoachClass(coachClass);
    setSelectedCoachNumber(coachNumber);
    setSelectedSeats(seats);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (booking: TicketBooking) => {
    setIsPaymentModalOpen(false);
    setActivePassBooking(booking);
    setIsPassModalOpen(true);
    const updated = getStoredBookings();
    setActiveBookings(updated);
  };

  const handleTrackLiveJourney = (booking: TicketBooking) => {
    setIsPassModalOpen(false);
    setActivePassBooking(booking);
    if (booking.cityId) {
      setSelectedCity(booking.cityId);
    }
    setActiveTab('live');
  };

  const handleSelectOriginOnMap = (stationId: string) => {
    setMapOriginId(stationId);
    setActiveTab('book');
  };

  const handleSelectDestOnMap = (stationId: string) => {
    setMapDestId(stationId);
    setActiveTab('book');
  };

  const handleBalanceUpdated = (newBalance: number) => {
    if (currentUser) {
      const updated = { ...currentUser, smartCardBalance: newBalance };
      setCurrentUser(updated);
      saveStoredUser(updated);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        selectedCity={selectedCity}
        setSelectedCity={handleCityChange}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenCardTopup={() => setIsCardTopupOpen(true)}
        offlineMode={offlineMode}
        setOfflineMode={setOfflineMode}
        activeTicketCount={activeBookings.length}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Offline Banner Indicator */}
        {offlineMode && (
          <div className="mb-6 p-4 rounded-3xl bg-amber-500 text-slate-950 flex items-center justify-between font-bold text-xs shadow-md">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 bg-black/10 rounded-xl">⚡</span>
              <span>
                Offline Mode Active: Accessing locally cached QR passes and maps. Turnstile gates will scan without data connection.
              </span>
            </div>
            <button
              onClick={() => setActiveTab('wallet')}
              className="px-3 py-1.5 bg-slate-950 text-white rounded-xl text-xs hover:bg-slate-800 transition"
            >
              Open Offline Vault
            </button>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'book' && (
          <RoutePlanner
            currentUser={currentUser}
            selectedCity={selectedCity}
            setSelectedCity={handleCityChange}
            onProceedToSeatSelection={handleProceedToSeatSelection}
            onProceedToDirectCheckout={handleProceedToDirectCheckout}
            onSelectStationOnMap={(stId) => {
              setMapOriginId(stId);
              setActiveTab('map');
            }}
            prefilledOriginId={mapOriginId}
            prefilledDestId={mapDestId}
          />
        )}

        {activeTab === 'map' && (
          <InteractiveMap
            selectedCity={selectedCity}
            setSelectedCity={handleCityChange}
            onSelectOrigin={handleSelectOriginOnMap}
            onSelectDest={handleSelectDestOnMap}
            initialSelectedStationId={mapOriginId}
          />
        )}

        {activeTab === 'seats' && activeRoutePlan && (
          <SeatSelector
            routePlan={activeRoutePlan}
            initialCoachClass={selectedCoachClass}
            currentUser={currentUser}
            onProceedToPayment={handleSeatSelectorCheckout}
            onBackToRoute={() => setActiveTab('book')}
          />
        )}

        {activeTab === 'live' && (
          <LiveTracking
            selectedCity={selectedCity}
            setSelectedCity={handleCityChange}
            initialPnr={activePassBooking?.pnr}
            onSelectBookingForPass={(booking) => {
              setActivePassBooking(booking);
              setIsPassModalOpen(true);
            }}
          />
        )}

        {activeTab === 'wallet' && (
          <OfflineWallet
            onOpenPass={(booking) => {
              setActivePassBooking(booking);
              setIsPassModalOpen(true);
            }}
            onBookNewTrip={() => setActiveTab('book')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-white border-t border-slate-200 text-slate-500 py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-amber-400 font-bold">
              <Train className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm">IRCTC Metro Rail Connect</span>
              <p className="text-[11px] text-slate-400">
                Official National Ticketing Portal for Delhi Metro (DMRC), Mumbai Metro (MMMOCL) & Chennai Metro (CMRL)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-[11px] text-slate-600">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Ministry of Railways & Urban Mobility
            </span>
            <span className="text-slate-300">•</span>
            <span>256-Bit Encrypted Payments</span>
            <span className="text-slate-300">•</span>
            <span>National Common Mobility Card (NCMC) Compliant</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <LoginModal
        isOpen={isLoginModalOpen}
        currentUser={currentUser}
        selectedCity={selectedCity}
        onSelectCity={handleCityChange}
        onLoginSuccess={handleLoginSuccess}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {activeRoutePlan && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          routePlan={activeRoutePlan}
          coachClass={selectedCoachClass}
          coachNumber={selectedCoachNumber}
          selectedSeats={selectedSeats}
          currentUser={currentUser}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setIsPaymentModalOpen(false)}
        />
      )}

      <TicketPassModal
        isOpen={isPassModalOpen}
        booking={activePassBooking}
        onClose={() => setIsPassModalOpen(false)}
        onTrackLiveJourney={handleTrackLiveJourney}
      />

      <SmartCardTopup
        isOpen={isCardTopupOpen}
        selectedCity={selectedCity}
        currentUser={currentUser}
        onClose={() => setIsCardTopupOpen(false)}
        onBalanceUpdated={handleBalanceUpdated}
      />
    </div>
  );
}
