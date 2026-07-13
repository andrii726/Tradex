import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export interface StrategyLog {
  name: string;
  sessions: string[];
  timeframes: string[];
  entryRules: string;
  exitRules: string;
  riskPerTrade: string;
}

interface LogStrategyPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (strategy: StrategyLog) => void;
}

const AVAILABLE_SESSIONS = ['Asian', 'London', 'New York', 'Overlap'];
const AVAILABLE_TIMEFRAMES = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1'];

export const LogStrategyPanel = ({ isOpen, onClose, onSave }: LogStrategyPanelProps) => {
  const [animate, setAnimate] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);
  const [selectedTimeframes, setSelectedTimeframes] = useState<string[]>([]);
  const [entryRules, setEntryRules] = useState('');
  const [exitRules, setExitRules] = useState('');
  const [riskPerTrade, setRiskPerTrade] = useState('1.0');

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
    }
  }, [isOpen]);

  const toggleSession = (session: string) => {
    setSelectedSessions(prev =>
      prev.includes(session) ? prev.filter(s => s !== session) : [...prev, session]
    );
  };

  const toggleTimeframe = (timeframe: string) => {
    setSelectedTimeframes(prev =>
      prev.includes(timeframe) ? prev.filter(t => t !== timeframe) : [...prev, timeframe]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name,
      sessions: selectedSessions,
      timeframes: selectedTimeframes,
      entryRules,
      exitRules,
      riskPerTrade
    });

    // Reset
    setName('');
    setSelectedSessions([]);
    setSelectedTimeframes([]);
    setEntryRules('');
    setExitRules('');
    setRiskPerTrade('1.0');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity duration-300 ${
          animate ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Panel */}
      <div
        className={`relative h-full w-full sm:w-[55%] md:w-[45%] bg-[#0D0D0D] border-l border-[#C9A84C]/15 flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform z-10 shadow-2xl shadow-black ${
          animate ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#C9A84C]/10 flex justify-between items-center bg-[#0D0D0D] shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-300 tracking-widest uppercase flex items-center">
              <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full mr-2" />
              Add Trading Strategy
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">Configure rules, timeframe, and risk parameters</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
              Strategy Setup
            </h3>

            {/* Strategy Name */}
            <div className="space-y-1.5">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Strategy Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. NY Reversal Scalp"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg glass-input text-xs"
              />
            </div>

            {/* Risk Per Trade */}
            <div className="space-y-1.5">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Risk Per Trade (%)</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="1.0"
                  value={riskPerTrade}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^[0-9]*\.?[0-9]*$/.test(val)) {
                      setRiskPerTrade(val);
                    }
                  }}
                  className="w-full h-9 pl-3 pr-8 rounded-lg glass-input text-xs font-mono"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">%</span>
              </div>
            </div>

            {/* Sessions Multi-select Chips */}
            <div className="space-y-2">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Sessions Traded</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SESSIONS.map((session) => {
                  const isSelected = selectedSessions.includes(session);
                  return (
                    <button
                      key={session}
                      type="button"
                      onClick={() => toggleSession(session)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-semibold uppercase tracking-wider border transition-all cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#C9A84C] shadow-sm shadow-[#C9A84C]/5'
                          : 'bg-[#141414] border-white/10 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {session}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timeframes Multi-select Chips */}
            <div className="space-y-2">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Timeframes Used</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TIMEFRAMES.map((tf) => {
                  const isSelected = selectedTimeframes.includes(tf);
                  return (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => toggleTimeframe(tf)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-semibold border transition-all cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#C9A84C] shadow-sm shadow-[#C9A84C]/5'
                          : 'bg-[#141414] border-white/10 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {tf}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Entry Rules */}
            <div className="space-y-1.5">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Entry Rules Checklist</label>
              <textarea
                rows={3}
                placeholder="1. Price sweeps previous session high/low..."
                value={entryRules}
                onChange={(e) => setEntryRules(e.target.value)}
                className="w-full p-3 rounded-lg glass-input text-xs resize-none"
              />
            </div>

            {/* Exit Rules */}
            <div className="space-y-1.5">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Exit Rules Checklist</label>
              <textarea
                rows={3}
                placeholder="1. Take Profit at next key liquidity level..."
                value={exitRules}
                onChange={(e) => setExitRules(e.target.value)}
                className="w-full p-3 rounded-lg glass-input text-xs resize-none"
              />
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#C9A84C]/10 flex justify-between items-center bg-[#0D0D0D] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="text-[10px] text-zinc-500 hover:text-[#C9A84C] transition-colors cursor-pointer font-bold uppercase tracking-widest focus:outline-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!name.trim()}
            className="px-6 py-2.5 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none"
          >
            Save Strategy
          </button>
        </div>
      </div>
    </div>
  );
};
