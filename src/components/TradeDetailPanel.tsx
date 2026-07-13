import { useState, useEffect } from 'react';
import { X, Calendar, MapPin, BarChart3, Info, Eye, FileImage } from 'lucide-react';
import type { TradeRecord } from './mockTradesData';

// Premium SVG Chart Mockup to represent the screenshot
const MockChartScreenshot = ({ filename }: { filename: string }) => (
  <div className="relative w-full max-w-3xl border border-[#C9A84C]/20 rounded-xl overflow-hidden bg-[#0A0A0A] shadow-2xl select-none">
    {/* Top bar */}
    <div className="flex justify-between items-center px-4 py-2.5 bg-[#121212] border-b border-white/5 text-[10px] text-zinc-500 font-mono">
      <span className="truncate max-w-[250px]">{filename}</span>
      <span className="text-[#C9A84C] font-semibold tracking-wider uppercase text-[8px]">Tradex Chart Engine v1.0</span>
    </div>

    <div className="relative bg-[#070707] w-full p-4 flex items-center justify-center">
      <svg viewBox="0 0 800 450" className="w-full h-auto">
        {/* Grid Lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="450" fill="url(#grid)" />

        {/* Chart axes */}
        <line x1="50" y1="400" x2="750" y2="400" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" />
        <line x1="750" y1="50" x2="750" y2="400" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" />

        {/* Y-axis price labels */}
        <text x="760" y="80" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace">1.25800</text>
        <text x="760" y="150" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace">1.25500</text>
        <text x="760" y="220" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace">1.25200</text>
        <text x="760" y="290" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace">1.24900</text>
        <text x="760" y="360" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace">1.24600</text>

        {/* X-axis time labels */}
        <text x="100" y="420" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace" textAnchor="middle">08:00</text>
        <text x="250" y="420" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace" textAnchor="middle">10:00</text>
        <text x="400" y="420" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace" textAnchor="middle">12:00</text>
        <text x="550" y="420" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace" textAnchor="middle">14:00</text>
        <text x="700" y="420" fill="rgba(255, 255, 255, 0.25)" fontSize="9" fontFamily="monospace" textAnchor="middle">16:00</text>

        {/* Support and Resistance Indicators */}
        <line x1="50" y1="120" x2="750" y2="120" stroke="rgba(201, 168, 76, 0.12)" strokeWidth="1" strokeDasharray="4,4" />
        <text x="60" y="113" fill="rgba(201, 168, 76, 0.4)" fontSize="8" fontFamily="sans-serif" letterSpacing="1">RESISTANCE LEVEL</text>

        <line x1="50" y1="310" x2="750" y2="310" stroke="rgba(201, 168, 76, 0.12)" strokeWidth="1" strokeDasharray="4,4" />
        <text x="60" y="303" fill="rgba(201, 168, 76, 0.4)" fontSize="8" fontFamily="sans-serif" letterSpacing="1">SUPPORT LEVEL</text>

        {/* Candlesticks: Red and Green */}
        {/* Candle 1 */}
        <line x1="80" y1="260" x2="80" y2="320" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="74" y="270" width="12" height="40" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 2 */}
        <line x1="120" y1="280" x2="120" y2="340" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="114" y="295" width="12" height="30" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 3 */}
        <line x1="160" y1="300" x2="160" y2="330" stroke="#10b981" strokeWidth="1.5" />
        <rect x="154" y="312" width="12" height="5" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 4 */}
        <line x1="200" y1="240" x2="200" y2="320" stroke="#10b981" strokeWidth="1.5" />
        <rect x="194" y="250" width="12" height="60" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 5 */}
        <line x1="240" y1="200" x2="240" y2="270" stroke="#10b981" strokeWidth="1.5" />
        <rect x="234" y="210" width="12" height="42" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 6 */}
        <line x1="280" y1="210" x2="280" y2="250" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="274" y="220" width="12" height="20" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 7 */}
        <line x1="320" y1="160" x2="320" y2="240" stroke="#10b981" strokeWidth="1.5" />
        <rect x="314" y="170" width="12" height="55" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 8 */}
        <line x1="360" y1="120" x2="360" y2="200" stroke="#10b981" strokeWidth="1.5" />
        <rect x="354" y="130" width="12" height="50" fill="#10b981" opacity="0.8" rx="1" />

        {/* Entry Marker */}
        <circle cx="360" cy="180" r="4.5" fill="#C9A84C" stroke="#070707" strokeWidth="1" />
        <line x1="360" y1="180" x2="300" y2="180" stroke="#C9A84C" strokeWidth="1" strokeDasharray="2,2" />
        <rect x="225" y="171" width="70" height="18" fill="#1A1A1A" stroke="#C9A84C" strokeWidth="1" rx="4" />
        <text x="260" y="183" fill="#C9A84C" fontSize="8" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">ENTRY BUY</text>

        {/* Candle 9 */}
        <line x1="400" y1="100" x2="400" y2="160" stroke="#10b981" strokeWidth="1.5" />
        <rect x="394" y="110" width="12" height="40" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 10 */}
        <line x1="440" y1="90" x2="440" y2="140" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="434" y="100" width="12" height="25" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 11 */}
        <line x1="480" y1="70" x2="480" y2="120" stroke="#10b981" strokeWidth="1.5" />
        <rect x="474" y="80" width="12" height="35" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 12 */}
        <line x1="520" y1="50" x2="520" y2="100" stroke="#10b981" strokeWidth="1.5" />
        <rect x="514" y="55" width="12" height="35" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 13 */}
        <line x1="560" y1="50" x2="560" y2="110" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="554" y="60" width="12" height="30" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Exit Marker */}
        <circle cx="560" cy="60" r="4.5" fill="#C9A84C" stroke="#070707" strokeWidth="1" />
        <line x1="560" y1="60" x2="620" y2="60" stroke="#C9A84C" strokeWidth="1" strokeDasharray="2,2" />
        <rect x="625" y="51" width="70" height="18" fill="#1A1A1A" stroke="#C9A84C" strokeWidth="1" rx="4" />
        <text x="660" y="63" fill="#C9A84C" fontSize="8" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">EXIT TARGET</text>

        {/* Candle 14 */}
        <line x1="600" y1="80" x2="600" y2="150" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="594" y="95" width="12" height="45" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 15 */}
        <line x1="640" y1="120" x2="640" y2="180" stroke="#ef4444" strokeWidth="1.5" />
        <rect x="634" y="130" width="12" height="40" fill="#ef4444" opacity="0.8" rx="1" />

        {/* Candle 16 */}
        <line x1="680" y1="100" x2="680" y2="150" stroke="#10b981" strokeWidth="1.5" />
        <rect x="674" y="110" width="12" height="30" fill="#10b981" opacity="0.8" rx="1" />

        {/* Candle 17 */}
        <line x1="720" y1="80" x2="720" y2="130" stroke="#10b981" strokeWidth="1.5" />
        <rect x="714" y="90" width="12" height="30" fill="#10b981" opacity="0.8" rx="1" />

        {/* Smooth Golden EMA Line */}
        <path
          d="M 80 300 C 140 310, 200 270, 240 230 C 280 190, 320 170, 360 150 C 400 130, 440 110, 480 90 C 520 70, 560 75, 600 100 C 640 125, 680 130, 720 110"
          fill="none"
          stroke="#C9A84C"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* SL and TP Price lines */}
        <line x1="330" y1="210" x2="740" y2="210" stroke="rgba(239, 68, 68, 0.3)" strokeWidth="1" strokeDasharray="3,3" />
        <text x="730" y="204" fill="rgba(239, 68, 68, 0.6)" fontSize="7" fontFamily="sans-serif" textAnchor="end">STOP LOSS LEVEL</text>

        <line x1="330" y1="50" x2="740" y2="50" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1" strokeDasharray="3,3" />
        <text x="730" y="44" fill="rgba(16, 185, 129, 0.6)" fontSize="7" fontFamily="sans-serif" textAnchor="end">TAKE PROFIT LEVEL</text>
      </svg>
    </div>
  </div>
);

interface TradeDetailPanelProps {
  trade: TradeRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (tradeId: string) => Promise<void>;
}

export const TradeDetailPanel = ({ trade, isOpen, onClose, onDelete }: TradeDetailPanelProps) => {
  const [animate, setAnimate] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
      setIsLightboxOpen(false);
      setShowConfirm(false);
      setIsDeleting(false);
    }
  }, [isOpen]);

  const handleConfirmDelete = async () => {
    if (!trade) return;
    setIsDeleting(true);
    try {
      await onDelete(trade.id);
      onClose();
    } catch (err) {
      console.error(err);
      setIsDeleting(false);
    }
  };

  if (!isOpen || !trade) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end select-none">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className={`absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity duration-300 ${animate ? 'opacity-100' : 'opacity-0'
            }`}
        />

        {/* Detail Slide-in Panel */}
        <div
          className={`relative h-full w-full sm:w-[55%] md:w-[45%] bg-[#0D0D0D] border-l border-[#C9A84C]/15 flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform z-10 shadow-2xl shadow-black ${animate ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
          {/* ================= STATIC HEADER ================= */}
          <div className="px-6 py-5 border-b border-[#C9A84C]/10 flex justify-between items-start bg-[#0D0D0D] shrink-0">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <h2 className="text-base font-bold text-[#E8E8E8] tracking-wide">{trade.pair}</h2>
                <span className={`px-2 py-0.5 rounded text-[9px] tracking-wider uppercase font-semibold ${trade.dir === 'BUY' ? 'text-emerald-400 bg-emerald-950/20 border border-emerald-900/10' : 'text-red-400 bg-red-950/20 border border-red-900/10'
                  }`}>
                  {trade.dir}
                </span>
              </div>
              <div className="flex items-center space-x-3 text-[10px] text-zinc-500 font-light">
                <span className="flex items-center">
                  <Calendar className="h-3.5 w-3.5 text-zinc-600 mr-1" />
                  {trade.date}
                </span>
                <span className="w-1 h-1 rounded-full bg-zinc-800" />
                <span className="text-zinc-400 uppercase tracking-widest font-mono text-[9px]">{trade.id}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {showConfirm ? (
                <div className="flex items-center space-x-2 bg-red-950/20 border border-red-900/30 px-2 py-1 rounded text-[10px] select-none animate-fadeIn">
                  <span className="text-red-400 font-medium">{isDeleting ? 'Deleting...' : 'Are you sure?'}</span>
                  {!isDeleting && (
                    <>
                      <button
                        type="button"
                        onClick={handleConfirmDelete}
                        className="text-red-500 hover:text-red-400 font-bold hover:underline uppercase transition-all cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <span className="text-zinc-700">|</span>
                      <button
                        type="button"
                        onClick={() => setShowConfirm(false)}
                        className="text-zinc-400 hover:text-zinc-350 font-bold hover:underline uppercase transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => console.log('Edit Trade clicked: UI only')}
                    className="text-[10px] font-bold text-[#C9A84C] hover:text-[#DFBE64] hover:underline transition-all mr-1.5 focus:outline-none uppercase tracking-wider"
                  >
                    Edit Trade
                  </button>
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="text-[10px] font-bold text-red-500 hover:text-red-400 hover:underline transition-all mr-1.5 focus:outline-none uppercase tracking-wider cursor-pointer"
                  >
                    Delete Trade
                  </button>
                </>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ================= SCROLLABLE PANEL CONTENT ================= */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">

            {/* SECTION 1 — PRICE DETAILS */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                Section 1 — Trade Parameters
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Entry Price</span>
                  <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{trade.entry}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Exit Price</span>
                  <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{trade.exit}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Lot Size</span>
                  <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{trade.lotSize} Lots</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Stop Loss (SL)</span>
                  <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{trade.stopLoss || 'N/A'}</span>
                </div>
                <div className="col-span-1 sm:col-span-2">
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Take Profit (TP)</span>
                  <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{trade.takeProfit || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* SECTION 2 — RESULTS */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                Section 2 — Trade Outcome
              </h3>
              <div className="grid grid-cols-3 gap-4 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Outcome</span>
                  <span className={`inline-flex items-center text-[10px] font-semibold mt-1 px-2.5 py-0.5 rounded-full ${trade.result === 'Win'
                      ? 'text-emerald-400 bg-emerald-950/20 border border-emerald-900/10'
                      : trade.result === 'Loss'
                        ? 'text-red-400 bg-red-950/20 border border-red-900/10'
                        : 'text-zinc-300 bg-zinc-800/20 border border-zinc-700/10'
                    }`}>
                    {trade.result}
                  </span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">R-Multiple</span>
                  <span className={`text-xs font-semibold block mt-1 ${trade.result === 'Win' ? 'text-[#C9A84C]' : trade.result === 'Loss' ? 'text-red-400/90' : 'text-zinc-400'
                    }`}>
                    {trade.result === 'Breakeven' ? '0.0 R' : trade.result === 'Win' ? `+${trade.rMultiple} R` : `-${trade.rMultiple} R`}
                  </span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Profit / Loss</span>
                  <span className={`text-xs font-mono font-bold block mt-1 ${trade.result === 'Win' ? 'text-[#C9A84C]' : trade.result === 'Loss' ? 'text-red-400/90' : 'text-zinc-500'
                    }`}>
                    {trade.result === 'Breakeven' ? '$0' : trade.result === 'Win' ? `+$${Number(trade.pnl).toLocaleString()}` : `-$${Number(Math.abs(Number(trade.pnl))).toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 3 — CONTEXT */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                Section 3 — Market Context
              </h3>
              <div className="grid grid-cols-3 gap-4 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold flex items-center">
                    <MapPin className="h-2.5 w-2.5 mr-1 text-zinc-600" /> Session
                  </span>
                  <span className="text-xs text-zinc-300 font-medium block mt-1">{trade.session}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold flex items-center">
                    <BarChart3 className="h-2.5 w-2.5 mr-1 text-zinc-600" /> Timeframe
                  </span>
                  <span className="text-xs text-zinc-300 font-medium block mt-1">{trade.timeframe}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Setup Tag</span>
                  <span className="text-[10px] text-[#C9A84C] font-semibold border border-[#C9A84C]/25 bg-[#C9A84C]/5 px-2 py-0.5 rounded block mt-1 text-center w-fit">
                    {trade.setupTag || 'None'}
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 4 — RULE COMPLIANCE */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
                Section 4 — Rule Compliance
                <Info className="h-3 w-3 text-zinc-600 ml-1.5" />
              </h3>
              <div className="space-y-3.5 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
                {/* Entry Rule */}
                <div className="flex flex-col">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-400 font-medium">Followed Entry Rules</span>
                    {/* Read-Only custom switch */}
                    <div className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-not-allowed ${trade.entryRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                      }`}>
                      <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${trade.entryRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`} />
                    </div>
                  </div>
                  {!trade.entryRulesFollowed && (
                    <p className="mt-2 text-[10px] text-red-400/80 bg-red-950/10 border border-red-900/10 px-3 py-1.5 rounded-lg italic">
                      Reason: {trade.entryRulesReason || 'No details provided.'}
                    </p>
                  )}
                </div>

                {/* Exit Rule */}
                <div className="flex flex-col border-t border-zinc-900/50 pt-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-400 font-medium">Followed Exit Rules</span>
                    <div className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-not-allowed ${trade.exitRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                      }`}>
                      <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${trade.exitRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`} />
                    </div>
                  </div>
                  {!trade.exitRulesFollowed && (
                    <p className="mt-2 text-[10px] text-red-400/80 bg-red-950/10 border border-red-900/10 px-3 py-1.5 rounded-lg italic">
                      Reason: {trade.exitRulesReason || 'No details provided.'}
                    </p>
                  )}
                </div>

                {/* Risk Rule */}
                <div className="flex flex-col border-t border-zinc-900/50 pt-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-400 font-medium">Followed Risk Rules</span>
                    <div className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-not-allowed ${trade.riskRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                      }`}>
                      <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${trade.riskRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`} />
                    </div>
                  </div>
                  {!trade.riskRulesFollowed && (
                    <p className="mt-2 text-[10px] text-red-400/80 bg-red-950/10 border border-red-900/10 px-3 py-1.5 rounded-lg italic">
                      Reason: {trade.riskRulesReason || 'No details provided.'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 5 — NOTES & PROOF */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                Section 5 — Notes & Chart Proof
              </h3>

              {/* Pre Trade notes */}
              <div>
                <span className="block text-[8px] text-zinc-500 uppercase tracking-wider mb-1 font-medium">Pre-Trade Notes</span>
                <div className="p-3 bg-[#141414]/30 border border-zinc-900 rounded-lg text-xs text-zinc-400 font-light leading-relaxed whitespace-pre-wrap">
                  {trade.preTradeNotes || 'No notes written before entry.'}
                </div>
              </div>

              {/* Post Trade notes */}
              <div>
                <span className="block text-[8px] text-zinc-500 uppercase tracking-wider mb-1 font-medium">Post-Trade Notes</span>
                <div className="p-3 bg-[#141414]/30 border border-zinc-900 rounded-lg text-xs text-zinc-400 font-light leading-relaxed whitespace-pre-wrap">
                  {trade.postTradeNotes || 'No notes written after exit.'}
                </div>
              </div>

              {/* Screenshot Upload display */}
              <div>
                <span className="block text-[8px] text-zinc-500 uppercase tracking-wider mb-1 font-medium">Chart Screenshot</span>
                {trade.screenshotName ? (
                  <div
                    onClick={() => setIsLightboxOpen(true)}
                    className="border border-zinc-900 rounded-xl overflow-hidden bg-[#141414]/10 p-3 flex items-center justify-between group cursor-pointer hover:border-[#C9A84C]/30 hover:bg-[#141414]/20 transition-all select-none"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-12 rounded bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-600 relative overflow-hidden">
                        <FileImage className="h-5 w-5 text-zinc-500" />
                        {/* Fake grid lines on thumbnail mock */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(201,168,76,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(201,168,76,0.05)_1px,transparent_1px)] bg-[size:5px_5px]" />
                      </div>
                      <div>
                        <p className="text-xs text-zinc-300 font-medium truncate max-w-[180px]">{trade.screenshotName}</p>
                        <p className="text-[8px] text-zinc-600 uppercase tracking-wider">Screenshot Attached</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsLightboxOpen(true);
                      }}
                      className="p-1.5 rounded bg-zinc-900/60 hover:bg-[#C9A84C]/10 text-zinc-500 hover:text-[#C9A84C] border border-zinc-800 hover:border-[#C9A84C]/30 transition-all focus:outline-none flex items-center text-[10px] space-x-1 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider hidden sm:inline">View</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 border border-zinc-900 rounded-xl text-center text-xs text-zinc-600 italic">
                    No screenshot attached
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= STATIC BOTTOM ACTIONS ================= */}
          <div className="px-6 py-4 border-t border-[#C9A84C]/10 flex justify-end items-center bg-[#0D0D0D] shrink-0">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-[#E8E8E8] text-xs font-semibold transition-all focus:outline-none cursor-pointer"
            >
              Close Detail
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal Overlay */}
        {isLightboxOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-10 select-none animate-fadeIn">
            {/* Backdrop Click to Close */}
            <div className="absolute inset-0 cursor-zoom-out" onClick={() => setIsLightboxOpen(false)} />

            {/* Lightbox Container */}
            <div className="relative w-full max-w-4xl flex flex-col items-center justify-center p-2 z-10">
              {/* Close (X) Button */}
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="absolute -top-12 right-2 p-2 rounded-lg border border-white/10 bg-zinc-900/60 hover:bg-zinc-800 hover:border-white/20 text-zinc-400 hover:text-white transition-colors focus:outline-none cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Full-size Image: Mock Premium Chart Graphic */}
              <div className="w-full max-w-3xl transform scale-100 transition-transform duration-300">
                <MockChartScreenshot filename={trade.screenshotName || 'screenshot.png'} />
              </div>
            </div>
          </div>
        )}
      </>
      );
};
