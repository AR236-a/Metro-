import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TicketBooking } from '../types/metro';
import { getOfflinePasses, getStoredBookings } from '../utils/storage';
import { 
  QrCode, 
  WifiOff, 
  Download, 
  MapPin, 
  Clock, 
  PhoneCall, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Share2, 
  Train,
  Sun,
  AlertCircle
} from 'lucide-react';

interface OfflineWalletProps {
  onOpenPass: (booking: TicketBooking) => void;
  onBookNewTrip: () => void;
}

export const OfflineWallet: React.FC<OfflineWalletProps> = ({
  onOpenPass,
  onBookNewTrip,
}) => {
  const [passes, setPasses] = useState<TicketBooking[]>([]);
  const [selectedPass, setSelectedPass] = useState<TicketBooking | null>(null);
  const [brightnessMode, setBrightnessMode] = useState(false);

  useEffect(() => {
    const offlineList = getOfflinePasses();
    const storedList = getStoredBookings();
    const merged = offlineList.length > 0 ? offlineList : storedList;
    setPasses(merged);
    if (merged.length > 0) {
      setSelectedPass(merged[0]);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Offline Pass Vault Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5" /> Offline Digital Wallet
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Offline Passes & Travel Vault
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              All tickets, QR codes & travel itineraries are stored securely on this device and work without internet.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onBookNewTrip}
              className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition"
            >
              Book New Pass
            </button>
          </div>
        </div>
      </div>

      {passes.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: List of Saved Passes */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Cached Passes ({passes.length})
            </div>

            <div className="space-y-2.5">
              {passes.map((p) => {
                const isSelected = selectedPass?.pnr === p.pnr;
                return (
                  <div
                    key={p.pnr}
                    onClick={() => setSelectedPass(p)}
                    className={`p-4 rounded-2xl border cursor-pointer transition ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-500 shadow-sm'
                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-indigo-700">{p.pnr}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                        Offline Ready
                      </span>
                    </div>

                    <div className="mt-2 text-sm font-bold text-slate-900 flex items-center justify-between">
                      <span className="truncate">{p.origin.name.split(' (')[0]}</span>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mx-2" />
                      <span className="truncate">{p.destination.name.split(' (')[0]}</span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>Coach {p.coachNumber} • {p.selectedSeats.join(', ')}</span>
                      <span className="font-bold text-emerald-700">₹{p.totalFare}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center/Right: Detailed Offline QR Pass Card */}
          {selectedPass && (
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Instant Gate Scanner Pass
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {selectedPass.origin.name} ➔ {selectedPass.destination.name}
                  </h3>
                </div>

                <button
                  onClick={() => setBrightnessMode(!brightnessMode)}
                  className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl border transition ${
                    brightnessMode
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> High Brightness
                </button>
              </div>

              {/* QR Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div
                  className={`p-6 rounded-3xl flex flex-col items-center justify-center transition-all ${
                    brightnessMode ? 'bg-white text-black shadow-2xl border-2 border-amber-300' : 'bg-slate-50 border border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="p-3 bg-white rounded-2xl shadow-inner border border-slate-200">
                    <QRCodeSVG
                      value={selectedPass.qrCodeData || selectedPass.pnr}
                      size={180}
                      level="H"
                      includeMargin={true}
                    />
                  </div>

                  <div className="mt-3 text-center">
                    <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                      PNR Code
                    </div>
                    <div className="text-base font-black font-mono text-indigo-700 tracking-wider">
                      {selectedPass.pnr}
                    </div>
                  </div>
                </div>

                {/* Journey Metadata */}
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">Passenger Details</div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5">{selectedPass.passengerName}</div>
                    <div className="text-[11px] text-slate-500">{selectedPass.passengerPhone}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Coach & Class</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        Coach {selectedPass.coachNumber} ({selectedPass.coachClass})
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Reserved Seats</div>
                      <div className="font-bold text-indigo-700 mt-0.5">
                        {selectedPass.selectedSeats.join(', ')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Entry Gate</div>
                      <div className="font-bold text-emerald-700 mt-0.5">{selectedPass.entryGate || 'Gate 2 (AFC)'}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Platform</div>
                      <div className="font-bold text-amber-800 mt-0.5">Platform {selectedPass.platformNumber}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenPass(selectedPass)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition"
                  >
                    Open Fullscreen Modal Pass
                  </button>
                </div>
              </div>

              {/* Emergency Offline Directory */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-700 mb-2">
                  Emergency Offline Contacts & Support:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">DMRC 24x7 Helpline</div>
                      <div className="font-bold text-slate-900">155370</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-pink-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">Women Safety SOS</div>
                      <div className="font-bold text-slate-900">1091 / 112</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-slate-500">CISF Metro Security</div>
                      <div className="font-bold text-slate-900">011-22185555</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 bg-white border border-slate-200 rounded-3xl text-center space-y-3 shadow-sm">
          <QrCode className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No Offline Passes Cached Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Book any metro ticket online or via Smart Card, and your encrypted QR pass will be saved here automatically for offline subway use.
          </p>
          <button
            onClick={onBookNewTrip}
            className="mt-2 py-2.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition"
          >
            Plan Route & Book First Ticket
          </button>
        </div>
      )}
    </div>
  );
};
