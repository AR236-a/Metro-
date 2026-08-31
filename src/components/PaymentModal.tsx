import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CoachClass, RoutePlan, SeatInfo, TicketBooking, UserProfile } from '../types/metro';
import { METRO_CITIES } from '../data/metroCities';
import { saveBooking, updateSmartCardBalance } from '../utils/storage';
import { 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  QrCode, 
  Sparkles, 
  CheckCircle2, 
  Tag, 
  Lock, 
  ArrowRight, 
  AlertCircle 
} from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  routePlan: RoutePlan;
  coachClass: CoachClass;
  coachNumber: number;
  selectedSeats: SeatInfo[];
  currentUser: UserProfile | null;
  onPaymentSuccess: (booking: TicketBooking) => void;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  routePlan,
  coachClass,
  coachNumber,
  selectedSeats,
  currentUser,
  onPaymentSuccess,
  onClose,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'SMART_CARD' | 'CARD' | 'WALLET' | 'NET_BANKING'>('SMART_CARD');
  const [upiId, setUpiId] = useState('arnav@oksbi');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const cityId = routePlan.origin.cityId || 'delhi';
  const cityInfo = METRO_CITIES[cityId] || METRO_CITIES.delhi;

  const seatCount = Math.max(1, selectedSeats.length);
  const baseClassFare = coachClass === 'executive' 
    ? routePlan.fares.executive 
    : coachClass === 'women'
    ? routePlan.fares.womenCoach
    : routePlan.fares.standard;

  const baseFareTotal = baseClassFare * seatCount;
  const seatAddonTotal = selectedSeats.reduce((acc, s) => acc + s.priceModifier, 0);
  
  // Smart Card discount based on city
  let smartCardDiscount = 0;
  if (paymentMethod === 'SMART_CARD') {
    const ratio = cityId === 'chennai' ? 0.2 : (routePlan.fares.isPeakHour ? 0.1 : 0.2);
    smartCardDiscount = Math.round(baseFareTotal * ratio);
  }

  const subtotal = baseFareTotal + seatAddonTotal - smartCardDiscount - appliedDiscount;
  const taxes = Number((subtotal * 0.05).toFixed(2)); // 5% GST/Service tax
  const finalTotal = Math.max(5, Math.round(subtotal + taxes));

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === 'METRO20') {
      setAppliedDiscount(20);
      setCouponMessage('₹20 promo discount applied successfully!');
    } else if (couponCode.toUpperCase() === 'FIRST100') {
      setAppliedDiscount(30);
      setCouponMessage('First-time traveler discount applied!');
    } else {
      setCouponMessage('Invalid coupon code. Try METRO20');
    }
  };

  const handleProcessPayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      // Deduct smart card if selected
      if (paymentMethod === 'SMART_CARD' && currentUser) {
        updateSmartCardBalance(-finalTotal);
      }

      const pnrPrefix = cityId === 'mumbai' ? 'MUM' : cityId === 'chennai' ? 'CMRL' : 'DMRC';
      const generatedPnr = `${pnrPrefix}-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const now = new Date();
      const expiry = new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours valid

      const booking: TicketBooking = {
        pnr: generatedPnr,
        cityId,
        bookingTime: now.toISOString(),
        travelDate: now.toISOString().split('T')[0],
        travelTimeSlot: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} - Immediate`,
        origin: routePlan.origin,
        destination: routePlan.destination,
        routeStops: routePlan.stops.map((s) => s.station.name),
        interchanges: routePlan.interchanges.map((i) => `${i.station.name} (${i.fromLine} ➔ ${i.toLine})`),
        coachClass,
        coachNumber,
        selectedSeats: selectedSeats.length > 0 ? selectedSeats.map((s) => s.id) : ['General Boarding'],
        passengerName: currentUser?.name || 'Passenger Arnav Anand',
        passengerPhone: currentUser?.phone || '+91 98765 43210',
        passengerEmail: currentUser?.email || 'arnavanand040@gmail.com',
        baseFare: baseFareTotal,
        seatAddonFare: seatAddonTotal,
        discount: smartCardDiscount + appliedDiscount,
        taxes,
        totalFare: finalTotal,
        paymentMethod,
        paymentStatus: 'SUCCESS',
        qrCodeData: JSON.stringify({
          pnr: generatedPnr,
          city: cityId,
          from: routePlan.origin.id,
          to: routePlan.destination.id,
          class: coachClass,
          coach: coachNumber,
          seats: selectedSeats.map((s) => s.id),
          exp: expiry.toISOString(),
          sec: 'IRCTC_METRO_AFC_SECURE_TOKEN_2026',
        }),
        status: 'ACTIVE',
        expiresAt: expiry.toISOString(),
        entryGate: `Gate ${(routePlan.origin.gates || 2) > 1 ? '2' : '1'} (AFC)`,
        exitGate: `Gate ${(routePlan.destination.gates || 2) > 1 ? '3' : '1'} (AFC)`,
        platformNumber: routePlan.stops[0]?.platform || 1,
      };

      saveBooking(booking);

      // Trigger Confetti Celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        console.error(err);
      }

      setIsProcessing(false);
      onPaymentSuccess(booking);
    }, 1200);
  };

  return (
    <div
      id="metro-payment-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden text-slate-900 my-8">
        {/* Header */}
        <div className="bg-slate-50 p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-600">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  IRCTC Metro Secure Checkout
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 256-Bit Encrypted
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                {cityInfo.operatorShort} Instant Ticket Payment
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Trip Overview Pill */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Trip Details ({cityInfo.shortName})</span>
              <div className="font-bold text-slate-900 text-sm">
                {routePlan.origin.name} ➔ {routePlan.destination.name}
              </div>
              <div className="text-slate-500">
                {routePlan.totalStops} Stations • Coach {coachNumber} ({coachClass})
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Total Fare</span>
              <div className="font-black text-xl text-indigo-600">₹{finalTotal}</div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Payment Method
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: City Smart Card */}
              <div
                onClick={() => setPaymentMethod('SMART_CARD')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'SMART_CARD'
                    ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-900">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{cityInfo.smartCardName}</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">
                      {cityInfo.smartCardDiscount}
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="text-[10px] text-slate-400 block">Balance</span>
                  <span className="font-black text-slate-900">
                    ₹{currentUser?.smartCardBalance.toFixed(2) || '0.00'}
                  </span>
                </div>
              </div>

              {/* Option 2: UPI */}
              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'UPI'
                    ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">UPI / QR Code</div>
                    <div className="text-[10px] text-slate-500">GPay, PhonePe, Paytm, BHIM</div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded font-bold">
                  Zero Fee
                </span>
              </div>

              {/* Option 3: Credit/Debit Cards */}
              <div
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'CARD'
                    ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Debit / Credit Card</div>
                    <div className="text-[10px] text-slate-500">RuPay, Visa, Mastercard</div>
                  </div>
                </div>
              </div>

              {/* Option 4: IRCTC e-Wallet */}
              <div
                onClick={() => setPaymentMethod('WALLET')}
                className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'WALLET'
                    ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">IRCTC / Net Banking</div>
                    <div className="text-[10px] text-slate-500">SBI, HDFC, ICICI, PNB</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coupon Code Input */}
          <div className="pt-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter Promo Code (Try METRO20 or FIRST100)"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {couponMessage}
              </p>
            )}
          </div>

          {/* Fare Summary Breakdown */}
          <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-200 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Base Fare ({seatCount} passenger{seatCount > 1 ? 's' : ''})</span>
              <span>₹{baseFareTotal}</span>
            </div>
            {seatAddonTotal > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Seat Reservation & Priority Class</span>
                <span>+₹{seatAddonTotal}</span>
              </div>
            )}
            {smartCardDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>{cityInfo.smartCardName} Direct Discount</span>
                <span>-₹{smartCardDiscount}</span>
              </div>
            )}
            {appliedDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Promo Discount</span>
                <span>-₹{appliedDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST & Station Surcharge (5%)</span>
              <span>+₹{taxes}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-black text-slate-900">
              <span>Grand Total</span>
              <span className="text-lg text-indigo-600">₹{finalTotal}</span>
            </div>
          </div>

          {/* Pay Button */}
          <button
            id="btn-confirm-payment"
            onClick={handleProcessPayment}
            disabled={isProcessing}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-2xl font-black text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition"
          >
            {isProcessing ? (
              <span>Generating Secure AFC QR Pass...</span>
            ) : (
              <>
                <span>Pay ₹{finalTotal} & Generate QR Pass</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
