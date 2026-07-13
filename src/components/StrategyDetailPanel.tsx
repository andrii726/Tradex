import { useState, useEffect } from 'react';
import { X, Briefcase, Sliders, Clock, Info } from 'lucide-react';
import type { TradeRecord } from './mockTradesData';

interface StrategyDetailPanelProps {
  strategy: {
    name: string;
    sessions: string[];
    timeframes: string[];
    entryRules: string;
    exitRules: string;
    riskPerTrade: string;
  } | null;
  isOpen: boolean;
  onClose: () => void;
  strategyTrades: TradeRecord[];
}

export const StrategyDetailPanel = ({ strategy, isOpen, onClose, strategyTrades }: StrategyDetailPanelProps) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
    }
  }, [isOpen]);

  if (!isOpen || !strategy) return null;

  // Compute stats
  const totalTrades = strategyTrades.length;
  const wins = strategyTrades.filter(t => t.result === 'Win');
  const winRate = totalTrades > 0 ? Math.round((wins.length / totalTrades) * 100) : 0;
  
  const rMultiples = strategyTrades.map(t => {
    const r = parseFloat(t.rMultiple) || 0;
    return t.result === 'Win' ? r : t.result === 'Loss' ? -r : 0;
  });
  const avgR = totalTrades > 0 ? parseFloat((rMultiples.reduce((a, b) => a + b, 0) / totalTrades).toFixed(2)) : 0;
  
  const pnlList = strategyTrades.map(t => parseFloat(t.pnl) || 0);
  const totalPnl = pnlList.reduce((a, b) => a + b, 0);

  // Best/Worst Trade P&L values
  let bestTrade: TradeRecord | null = null;
  let worstTrade: TradeRecord | null = null;
  
  if (totalTrades > 0) {
    bestTrade = strategyTrades[0];
    worstTrade = strategyTrades[0];
    strategyTrades.forEach(t => {
      const p = parseFloat(t.pnl) || 0;
      const bp = parseFloat(bestTrade!.pnl) || 0;
      const wp = parseFloat(worstTrade!.pnl) || 0;
      if (p > bp) bestTrade = t;
      if (p < wp) worstTrade = t;
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity duration-300 ${
          animate ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-out Panel */}
      <div
        className={`relative h-full w-full sm:w-[55%] md:w-[45%] bg-[#0D0D0D] border-l border-[#C9A84C]/15 flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform z-10 shadow-2xl shadow-black ${
          animate ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#C9A84C]/10 flex justify-between items-start bg-[#0D0D0D] shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#E8E8E8] tracking-wide truncate max-w-[240px]">
              {strategy.name}
            </h2>
            <div className="flex items-center space-x-2 text-[10px] text-zinc-500 font-light mt-0.5">
              <span>Strategy Breakdown</span>
              <span className="w-1 h-1 rounded-full bg-zinc-800" />
              <span className="text-zinc-400 font-mono text-[9px]">{totalTrades} Trades Logged</span>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <button
              onClick={() => console.log('Edit Strategy clicked: UI only')}
              className="text-[10px] font-bold text-[#C9A84C] hover:text-[#DFBE64] hover:underline transition-all focus:outline-none uppercase tracking-wider cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={() => console.log('Archive Strategy clicked: UI only')}
              className="text-[10px] font-bold text-red-400 hover:text-red-300 hover:underline transition-all focus:outline-none uppercase tracking-wider cursor-pointer"
            >
              Archive
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin text-left">
          
          {/* SECTION 1 - PARAMETERS */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Sliders className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Model Parameters
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
              <div>
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Risk Limit</span>
                <span className="text-xs text-zinc-300 font-mono font-medium block mt-1">{strategy.riskPerTrade}% per trade</span>
              </div>
              <div className="col-span-2">
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Sessions</span>
                <span className="text-xs text-zinc-300 font-medium block mt-1">
                  {strategy.sessions.length > 0 ? strategy.sessions.join(', ') : 'All Sessions'}
                </span>
              </div>
              <div className="col-span-3">
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Timeframes</span>
                <span className="text-xs text-zinc-300 font-medium block mt-1">
                  {strategy.timeframes.length > 0 ? strategy.timeframes.join(', ') : 'All Timeframes'}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 2 - STATISTICS */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Briefcase className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Performance Metrics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
              <div>
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Win Rate</span>
                <span className="text-sm font-semibold text-zinc-300 block mt-1">{winRate}%</span>
              </div>
              <div>
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Avg R-Multiple</span>
                <span className={`text-sm font-semibold block mt-1 ${avgR >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                  {avgR >= 0 ? `+${avgR}` : avgR} R
                </span>
              </div>
              <div>
                <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Total P&L</span>
                <span className={`text-sm font-mono font-bold block mt-1 ${totalPnl >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                  {totalPnl >= 0 ? `+$${totalPnl.toLocaleString()}` : `-$${Math.abs(totalPnl).toLocaleString()}`}
                </span>
              </div>

              {bestTrade && (
                <div className="col-span-1 sm:col-span-2">
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Best Trade</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 truncate">
                    {bestTrade.pair} ({bestTrade.dir}) <span className="text-[#C9A84C] font-semibold font-mono">+${parseFloat(bestTrade.pnl).toLocaleString()}</span> on {bestTrade.date}
                  </span>
                </div>
              )}

              {worstTrade && (
                <div>
                  <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Worst Trade</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 truncate">
                    {worstTrade.pair} ({worstTrade.dir}) <span className="text-red-400 font-semibold font-mono">-${Math.abs(parseFloat(worstTrade.pnl)).toLocaleString()}</span> on {worstTrade.date}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 3 - RULES */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Info className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Strategy System Rules
            </h3>
            
            <div className="space-y-3 bg-[#141414]/15 border border-zinc-900 rounded-xl p-4">
              <div>
                <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Entry Execution Rules</span>
                <div className="mt-1.5 text-xs text-zinc-400 font-light leading-relaxed whitespace-pre-wrap">
                  {strategy.entryRules || 'No rules configured.'}
                </div>
              </div>
              
              <div className="border-t border-zinc-900/50 pt-3.5">
                <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Exit Execution Rules</span>
                <div className="mt-1.5 text-xs text-zinc-400 font-light leading-relaxed whitespace-pre-wrap">
                  {strategy.exitRules || 'No rules configured.'}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4 - RECENT TRADES */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Clock className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Recent Logged Trades
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {strategyTrades.length > 0 ? (
                strategyTrades.slice(0, 5).map((trade, idx) => {
                  const p = parseFloat(trade.pnl) || 0;
                  return (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-[#141414]/30 hover:bg-[#141414]/60 border border-zinc-800/20 rounded-lg p-3 transition-all duration-300"
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="px-2 py-0.5 rounded bg-[#0A0A0A] border border-zinc-800 text-[9px] font-semibold text-zinc-300">
                          {trade.pair}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-semibold ${
                          trade.dir === 'BUY' ? 'text-emerald-400 bg-emerald-950/20' : 'text-red-400 bg-red-950/20'
                        }`}>
                          {trade.dir}
                        </span>
                        <span className="text-[9px] text-zinc-600 font-light">{trade.date}</span>
                      </div>
                      
                      <div className="text-right">
                        <span className={`text-xs font-semibold block ${trade.result === 'Win' ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                          {trade.result === 'Win' ? `+${trade.rMultiple} R` : `-${trade.rMultiple} R`}
                        </span>
                        <span className="text-[9px] text-zinc-500 font-mono">
                          {p >= 0 ? `+$${p.toLocaleString()}` : `-$${Math.abs(p).toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 border border-zinc-900 rounded-xl text-center text-xs text-zinc-600 italic">
                  No trades logged under this strategy yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#C9A84C]/10 flex justify-end items-center bg-[#0D0D0D] shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-[#E8E8E8] text-xs font-semibold transition-all focus:outline-none cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
