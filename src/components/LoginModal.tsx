import React, { useState } from 'react';
import { UserProfile, CoachClass, MetroCityId } from '../types/metro';
import { METRO_CITIES, ALL_METRO_CITIES } from '../data/metroCities';
import { DEFAULT_USER, saveStoredUser } from '../utils/storage';
import { 
  Train, 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  Smartphone, 
  Mail, 
  ArrowRight, 
  CheckCircle2, 
  User, 
  Heart,
  Building2,
  MapPin
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  currentUser: UserProfile | null;
  selectedCity: MetroCityId;
  onSelectCity: (city: MetroCityId) => void;
  onLoginSuccess: (user: UserProfile) => void;
  onClose?: () => void;
  isMandatoryInitial?: boolean;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  currentUser,
  selectedCity,
  onSelectCity,
  onLoginSuccess,
  onClose,
  isMandatoryInitial = false,
}) => {
  const [authMethod, setAuthMethod] = useState<'quick' | 'phone' | 'email'>('quick');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [chosenCity, setChosenCity] = useState<MetroCityId>(selectedCity || 'delhi');
  const [smartCard, setSmartCard] = useState('1004 8839 2190');
  const [favouriteSeat, setFavouriteSeat] = useState<'window' | 'aisle' | 'priority' | 'any'>('window');
  const [favouriteCoach, setFavouriteCoach] = useState<CoachClass>('general');

  if (!isOpen) return null;

  const handleQuickDemoLogin = (profileType: 'commuter_delhi' | 'commuter_mumbai' | 'commuter_chennai' | 'executive' | 'women') => {
    let user: UserProfile = { ...DEFAULT_USER };

    if (profileType === 'commuter_delhi') {
      user = {
        ...DEFAULT_USER,
        name: 'Arnav Anand (Daily Commuter)',
        email: 'arnavanand040@gmail.com',
        preferredCity: 'delhi',
        favouriteCoachClass: 'general',
        favouriteSeatType: 'window',
        smartCardBalance: 420.0,
      };
      onSelectCity('delhi');
    } else if (profileType === 'commuter_mumbai') {
      user = {
        ...DEFAULT_USER,
        name: 'Rohan Deshmukh (Mumbai Metro)',
        email: 'rohan.mumbai@metro.in',
        preferredCity: 'mumbai',
        smartCardNumber: '2088 4491 8023',
        smartCardBalance: 650.0,
        favouriteCoachClass: 'general',
        favouriteSeatType: 'window',
      };
      onSelectCity('mumbai');
    } else if (profileType === 'commuter_chennai') {
      user = {
        ...DEFAULT_USER,
        name: 'Karthik Raman (Chennai CMRL)',
        email: 'karthik.cmrl@chennai.gov.in',
        preferredCity: 'chennai',
        smartCardNumber: '3104 9922 4110',
        smartCardBalance: 520.0,
        favouriteCoachClass: 'general',
        favouriteSeatType: 'window',
      };
      onSelectCity('chennai');
    } else if (profileType === 'executive') {
      user = {
        ...DEFAULT_USER,
        name: 'Vikram Malhotra (Executive Travel)',
        email: 'vikram.m@corporaterail.in',
        preferredCity: chosenCity,
        favouriteCoachClass: 'executive',
        favouriteSeatType: 'window',
        smartCardBalance: 1250.0,
      };
      onSelectCity(chosenCity);
    } else if (profileType === 'women') {
      user = {
        ...DEFAULT_USER,
        name: 'Pooja Sharma (Women Coach Pass)',
        email: 'pooja.sharma@delhitech.edu',
        preferredCity: chosenCity,
        favouriteCoachClass: 'women',
        favouriteSeatType: 'window',
        smartCardBalance: 680.0,
      };
      onSelectCity(chosenCity);
    }

    saveStoredUser(user);
    onLoginSuccess(user);
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (phone.length >= 10) {
        setOtpSent(true);
      } else {
        alert('Please enter a valid 10-digit mobile number');
      }
    } else {
      if (otp === '1234' || otp.length === 4 || otp.length === 6) {
        const user: UserProfile = {
          id: `usr-${Date.now()}`,
          name: name || `Passenger (${phone.slice(-4)})`,
          phone: `+91 ${phone}`,
          preferredCity: chosenCity,
          smartCardNumber: smartCard || `${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`,
          smartCardBalance: 300.0,
          favouriteSeatType: favouriteSeat,
          favouriteCoachClass: favouriteCoach,
          savedRoutes: [],
          seatAlerts: [],
          isGuest: false,
        };
        saveStoredUser(user);
        onSelectCity(chosenCity);
        onLoginSuccess(user);
      } else {
        alert('Enter valid OTP (or demo 1234)');
      }
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      const user: UserProfile = {
        id: `usr-${Date.now()}`,
        name: name || email.split('@')[0],
        email,
        phone: phone || '+91 98765 43210',
        preferredCity: chosenCity,
        smartCardNumber: smartCard || '1004 8839 2190',
        smartCardBalance: 500.0,
        favouriteSeatType: favouriteSeat,
        favouriteCoachClass: favouriteCoach,
        savedRoutes: [],
        seatAlerts: [],
        isGuest: false,
      };
      saveStoredUser(user);
      onSelectCity(chosenCity);
      onLoginSuccess(user);
    }
  };

  const handleGuestContinue = () => {
    const guestUser: UserProfile = {
      id: `guest-${Date.now()}`,
      name: 'Guest Passenger',
      preferredCity: chosenCity,
      smartCardNumber: '9901 2231 4455',
      smartCardBalance: 150.0,
      favouriteSeatType: 'window',
      favouriteCoachClass: 'general',
      savedRoutes: [],
      seatAlerts: [],
      isGuest: true,
    };
    saveStoredUser(guestUser);
    onSelectCity(chosenCity);
    onLoginSuccess(guestUser);
  };

  return (
    <div
      id="irctc-metro-login-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden text-slate-900 my-8">
        {/* Header Banner */}
        <div className="bg-slate-900 p-6 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-amber-500 rounded-2xl shadow-md text-slate-950">
                <Train className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold tracking-wider uppercase px-2 py-0.5 bg-white/10 rounded-md text-amber-300">
                  IRCTC Metro • National Transit
                </span>
                <h2 className="text-2xl font-black tracking-tight mt-0.5">IRCTC Metro Connect</h2>
              </div>
            </div>
            {!isMandatoryInitial && onClose && (
              <button
                id="close-login-btn"
                onClick={onClose}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                ✕
              </button>
            )}
          </div>
          <p className="text-slate-300 text-xs mt-3 font-medium">
            Book instant QR tickets across Delhi, Mumbai & Chennai metro networks with live seat alerts and offline passes.
          </p>

          {/* City Selection Bar in Header */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Primary Metro City:</span>
            <div className="flex items-center gap-1.5">
              {ALL_METRO_CITIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChosenCity(c.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    chosenCity === c.id
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {c.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Method Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 mb-6">
            <button
              id="tab-quick-login"
              onClick={() => setAuthMethod('quick')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'quick'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Quick Access
            </button>
            <button
              id="tab-phone-login"
              onClick={() => setAuthMethod('phone')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'phone'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-indigo-600" /> Mobile OTP
            </button>
            <button
              id="tab-email-login"
              onClick={() => setAuthMethod('email')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'email'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-indigo-600" /> Smart Card / Email
            </button>
          </div>

          {/* Tab 1: One-Click Demo Profiles */}
          {authMethod === 'quick' && (
            <div className="space-y-4">
              <div className="text-xs font-medium text-slate-500">
                Select your passenger profile to start immediately with pre-loaded Metro Smart Card & preferences:
              </div>

              <div className="grid gap-2.5">
                <button
                  id="btn-login-delhi"
                  onClick={() => handleQuickDemoLogin('commuter_delhi')}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-red-500 hover:bg-slate-50 transition group text-left shadow-2xs"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-700 group-hover:scale-105 transition font-bold">
                      DMRC
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                        Delhi Commuter (Arnav Anand)
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 font-medium">
                          Card: ₹420
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Prefers Window Seat • Yellow/Blue Line Frequent Traveler
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 transition" />
                </button>

                <button
                  id="btn-login-mumbai"
                  onClick={() => handleQuickDemoLogin('commuter_mumbai')}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-slate-50 transition group text-left shadow-2xs"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 group-hover:scale-105 transition font-bold">
                      MMM
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                        Mumbai Metro (Rohan Deshmukh)
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-medium">
                          Mumbai 1: ₹650
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Line 1 Versova-Ghatkopar & Line 3 Aqua Frequent Commuter
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
                </button>

                <button
                  id="btn-login-chennai"
                  onClick={() => handleQuickDemoLogin('commuter_chennai')}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-slate-50 transition group text-left shadow-2xs"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 group-hover:scale-105 transition font-bold">
                      CMRL
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                        Chennai Metro (Karthik Raman)
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                          Singara: ₹520
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Corridor 1 Airport & Central Interchange Commuter (20% Off)
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition" />
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Phone OTP Form */}
          {authMethod === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Passenger Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Arnav Anand"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number for Instant QR Pass SMS
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-600 text-xs font-bold">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    maxLength={10}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-r-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex justify-between">
                    <span>Enter 4-Digit OTP</span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Demo OTP: 1234</span>
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    maxLength={6}
                    autoFocus
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-base tracking-widest font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* Preferences */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" /> Default Seat & Coach Preferences
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Favourite Seat</label>
                    <select
                      value={favouriteSeat}
                      onChange={(e) => setFavouriteSeat(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                    >
                      <option value="window">Window Bay</option>
                      <option value="aisle">Aisle Quick Exit</option>
                      <option value="priority">Divyangjan / Senior</option>
                      <option value="any">Any Available</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Default Class</label>
                    <select
                      value={favouriteCoach}
                      onChange={(e) => setFavouriteCoach(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium"
                    >
                      <option value="general">General AC</option>
                      <option value="women">Reserved Women</option>
                      <option value="executive">Executive Chair</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2"
              >
                <span>{otpSent ? 'Verify OTP & Continue' : 'Send One-Time Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Tab 3: Email / Smart Card */}
          {authMethod === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Arnav Anand"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arnavanand040@gmail.com"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Smart Card / National Common Mobility Card (NCMC) Number
                </label>
                <input
                  type="text"
                  value={smartCard}
                  onChange={(e) => setSmartCard(e.target.value)}
                  placeholder="1004 8839 2190"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2"
              >
                <span>Save Profile & Link Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Guest Bypass */}
          <div className="mt-5 pt-4 border-t border-slate-200 text-center">
            <button
              id="btn-login-guest"
              type="button"
              onClick={handleGuestContinue}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold transition"
            >
              Continue as Guest Traveler without Sign-in ➔
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
