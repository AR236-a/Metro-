import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TicketBooking } from '../types/metro';
import { METRO_CITIES } from '../data/metroCities';
import { 
  Train, 
  QrCode, 
  Download, 
  Share2, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  PhoneCall, 
  ArrowRight, 
  CheckCircle2, 
  Armchair, 
  Sun, 
  WifiOff,
  Activity
} from 'lucide-react';

interface TicketPassModalProps {
  booking: TicketBooking | null;
  isOpen: boolean;
  onClose: () => void;
  onTrackLiveJourney: (booking: TicketBooking) => void;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  booking,
  isOpen,
  onClose,
  onTrackLiveJourney,
}) => {
  const [highBrightness, setHighBrightness] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen || !booking) return null;

  const cityId = booking.cityId || booking.origin.cityId || 'delhi';
  const cityInfo = METRO_CITIES[cityId] || METRO_CITIES.delhi;

  const handleDownloadTicket = () => {
    setDownloaded(true);
    const element = document.createElement('a');
    const file = new Blob([
      `IRCTC METRO DIGITAL QR PASS\nOperator: ${cityInfo.operatorName} (${cityInfo.operatorShort})\nPNR: ${booking.pnr}\nOrigin: ${booking.origin.name}\nDestination: ${booking.destination.name}\nCoach: ${booking.coachNumber} (${booking.coachClass})\nSeats: ${booking.selectedSeats.join(', ') || 'General Boarding'}\nFare: ₹${booking.totalFare}\nStatus: ${booking.status}\nValid until: ${new Date(booking.expiresAt).toLocaleTimeString()}`
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `IRCTC_Metro_Ticket_${booking.pnr}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div
      id="metro-ticket-pass-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden text-slate-900 my-6">
        {/* Pass Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500 text-slate-950 rounded-2xl">
              <Train className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-white/10 text-amber-300 rounded-md">
                IRCTC Metro • {cityInfo.operatorShort}
              </span>
              <h2 className="text-xl font-bold tracking-tight">{cityInfo.shortName} QR Ticket</h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            ✕
          </button>
        </div>

        {/* High Brightness Mode Banner for AFC Gates */}
        <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ready for {cityInfo.operatorShort} AFC Gate Scanner</span>
          </div>

          <button
            onClick={() => setHighBrightness(!highBrightness)}
            className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition ${
              highBrightness ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
            title="Max screen brightness for scanner"
          >
            <Sun className="w-3.5 h-3.5" />
            <span>{highBrightness ? 'Full Brightness ON' : 'Enhance Display'}</span>
          </button>
        </div>

        <div className={`p-6 space-y-6 ${highBrightness ? 'bg-white' : 'bg-slate-50/50'}`}>
          {/* Main QR Code Display Area */}
          <div className="flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-3xl shadow-sm space-y-4">
            <div className="p-3 bg-white border-2 border-dashed border-indigo-200 rounded-2xl relative shadow-xs">
              <QRCodeSVG
                value={booking.qrCodeData}
                size={180}
                level="H"
                includeMargin={true}
              />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-white shadow-xs p-1 flex items-center justify-center">
                  <Train className="w-4 h-4 text-indigo-700" />
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-xs text-slate-400 font-mono tracking-widest">
                PNR: <span className="font-bold text-slate-900 text-sm">{booking.pnr}</span>
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed & AFC Gate Active
              </div>
            </div>
          </div>

          {/* Journey Metadata */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-emerald-700 font-bold uppercase">Origin Boarding</span>
                <div className="text-sm font-black text-slate-900">{booking.origin.name}</div>
                <div className="text-[10px] text-slate-500">{booking.origin.hindiName}</div>
              </div>

              <div className="p-2 rounded-full bg-slate-100 text-slate-400">
                <ArrowRight className="w-4 h-4" />
              </div>

              <div className="space-y-0.5 text-right">
                <span className="text-[10px] text-rose-700 font-bold uppercase">Destination Exit</span>
                <div className="text-sm font-black text-slate-900">{booking.destination.name}</div>
                <div className="text-[10px] text-slate-500">{booking.destination.hindiName}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block">Class</span>
                <span className="font-bold text-slate-900 capitalize">{booking.coachClass}</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block">Coach</span>
                <span className="font-bold text-slate-900">Coach {booking.coachNumber}</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block">Fare Paid</span>
                <span className="font-bold text-emerald-600">₹{booking.totalFare}</span>
              </div>
            </div>

            {booking.selectedSeats.length > 0 && (
              <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5">
                  <Armchair className="w-3.5 h-3.5" /> Allocated Seats:
                </span>
                <span className="font-mono font-bold">{booking.selectedSeats.join(', ')}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onTrackLiveJourney(booking)}
              className="py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 transition"
            >
              <Activity className="w-4 h-4" /> Live Metro Radar
            </button>

            <button
              onClick={handleDownloadTicket}
              className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-bold text-xs border border-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-4 h-4" /> {downloaded ? 'Downloaded' : 'Save Offline'}
            </button>
          </div>

          {/* Offline Pass Indicator */}
          <div className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5 text-slate-400" />
            <span>Saved to Offline Vault. Accessible with or without mobile network.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
