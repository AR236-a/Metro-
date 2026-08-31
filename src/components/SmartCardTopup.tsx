import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { MetroCityId, UserProfile } from '../types/metro';
import { METRO_CITIES } from '../data/metroCities';
import { updateSmartCardBalance } from '../utils/storage';
import { 
  CreditCard, 
  Sparkles, 
  ShieldCheck, 
  Plus, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  Tag 
} from 'lucide-react';

interface SmartCardTopupProps {
  isOpen: boolean;
  selectedCity?: MetroCityId;
  currentUser: UserProfile | null;
  onClose: () => void;
  onBalanceUpdated: (newBalance: number) => void;
}

export const SmartCardTopup: React.FC<SmartCardTopupProps> = ({
  isOpen,
  selectedCity = 'delhi',
  currentUser,
  onClose,
  onBalanceUpdated,
}) => {
  const cityInfo = METRO_CITIES[selectedCity] || METRO_CITIES.delhi;
  const [selectedAmount, setSelectedAmount] = useState<number>(200);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');

  if (!isOpen) return null;

  const currentBalance = currentUser?.smartCardBalance || 0;
  const cardNumber = currentUser?.smartCardNumber || '1004 8839 2190';

  const handleRecharge = () => {
    const finalAmt = customAmount ? parseFloat(customAmount) : selectedAmount;
    if (isNaN(finalAmt) || finalAmt < 50) {
      alert('Minimum recharge amount is ₹50');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const newBal = updateSmartCardBalance(finalAmt);
      setIsProcessing(false);
      setSuccessMessage(`Successfully recharged ₹${finalAmt} to ${cityInfo.smartCardName}!`);

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (err) {
        console.error(err);
      }

      onBalanceUpdated(newBal);

      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 1800);
    }, 1000);
  };

  return (
    <div
      id="metro-card-topup-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden text-slate-900 my-6">
        {/* Header */}
        <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500 rounded-2xl shadow-sm text-slate-950">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-white/10 text-amber-300 rounded-md">
                IRCTC Metro • {cityInfo.operatorShort}
              </span>
              <h2 className="text-xl font-bold tracking-tight">{cityInfo.smartCardName} Top-Up</h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Smart Card Visual Display */}
          <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-800 p-5 rounded-2xl text-white shadow-md relative overflow-hidden border border-slate-700">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                  {cityInfo.operatorShort} National Transit Card
                </span>
                <div className="text-sm font-bold mt-0.5">{cityInfo.smartCardName}</div>
              </div>
              <Zap className="w-5 h-5 text-amber-400" />
            </div>

            <div className="my-4 font-mono text-sm tracking-widest text-slate-300">
              {cardNumber}
            </div>

            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] text-slate-400 uppercase">Available Balance</span>
                <div className="text-xl font-black text-emerald-400">
                  ₹{currentBalance.toFixed(2)}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[9px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-semibold border border-emerald-500/30">
                  {cityInfo.smartCardDiscount}
                </span>
              </div>
            </div>
          </div>

          {successMessage ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-center font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" /> {successMessage}
            </div>
          ) : (
            <>
              {/* Quick Amount Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Select Quick Top-Up Amount
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[100, 200, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                      }}
                      className={`py-2.5 rounded-xl font-black text-xs transition border ${
                        selectedAmount === amt && !customAmount
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Amount Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Or Enter Custom Amount (₹50 to ₹5000)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount..."
                    min="50"
                    max="5000"
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Secure Payment Guarantee */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant balance credit via UPI / BharatQR / Debit Cards.</span>
              </div>

              {/* Recharge Submit Button */}
              <button
                id="btn-confirm-card-topup"
                onClick={handleRecharge}
                disabled={isProcessing}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-2xl font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition"
              >
                {isProcessing ? (
                  <span>Processing Recharge...</span>
                ) : (
                  <>
                    <span>Recharge ₹{customAmount || selectedAmount} Instantly</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
