import { useState, useRef, useEffect } from 'react';
import { X, Search, UploadCloud, File, Check, Info } from 'lucide-react';
import { ASSETS, ASSET_CATEGORIES } from '../lib/assets';

import { type Account } from './DashboardScreen';

export interface TradeLog {
  pair: string;
  dir: 'BUY' | 'SELL';
  entry: string;
  exit: string;
  lotSize: string;
  stopLoss: string;
  takeProfit: string;
  result: 'Win' | 'Loss' | 'Breakeven';
  rMultiple: string;
  pnl: string;
  session: string;
  timeframe: string;
  setupTag: string;
  entryRulesFollowed: boolean;
  entryRulesReason?: string;
  exitRulesFollowed: boolean;
  exitRulesReason?: string;
  riskRulesFollowed: boolean;
  riskRulesReason?: string;
  preTradeNotes: string;
  postTradeNotes: string;
  screenshotName?: string;
  accountId?: string;
}

interface LogTradePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (trade: TradeLog & { accountId: string }) => void;
  accounts: Account[];
  onGoToAccounts: () => void;
}

const SETUP_CHIPS = [
  'Liquidity Sweep',
  'Breakout',
  'Reversal',
  'Trend Continuation'
];

export const LogTradePanel = ({ isOpen, onClose, onSave, accounts, onGoToAccounts }: LogTradePanelProps) => {
  // Panel animation state
  const [animate, setAnimate] = useState(false);

  // Form State
  const [accountId, setAccountId] = useState('');
  const [pair, setPair] = useState('EUR/USD');
  const [isPairDropdownOpen, setIsPairDropdownOpen] = useState(false);
  const [pairSearch, setPairSearch] = useState('');

  // Default account selection on open
  useEffect(() => {
    if (isOpen && accounts && accounts.length > 0) {
      const active = accounts.find(a => a.isActive);
      if (active) {
        setAccountId(active.id);
      } else {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts]);
  
  const [dir, setDir] = useState<'BUY' | 'SELL'>('BUY');
  const [entry, setEntry] = useState('');
  const [exit, setExit] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');

  const [result, setResult] = useState<'Win' | 'Loss' | 'Breakeven'>('Win');
  const [rMultiple, setRMultiple] = useState('');
  const [pnl, setPnl] = useState('');

  const [session, setSession] = useState('London');
  const [timeframe, setTimeframe] = useState('H1');
  const [setupTag, setSetupTag] = useState('');

  const [entryRulesFollowed, setEntryRulesFollowed] = useState(true);
  const [entryRulesReason, setEntryRulesReason] = useState('');

  const [exitRulesFollowed, setExitRulesFollowed] = useState(true);
  const [exitRulesReason, setExitRulesReason] = useState('');

  const [riskRulesFollowed, setRiskRulesFollowed] = useState(true);
  const [riskRulesReason, setRiskRulesReason] = useState('');

  const [preTradeNotes, setPreTradeNotes] = useState('');
  const [postTradeNotes, setPostTradeNotes] = useState('');
  
  // File upload state
  const [screenshotName, setScreenshotName] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync animation state with open/close
  useEffect(() => {
    if (isOpen) {
      // Trigger entrance transition next tick
      const timer = setTimeout(() => setAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
    }
  }, [isOpen]);

  // Handle click outside currency select dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsPairDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setScreenshotName(e.target.files[0].name);
    }
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setScreenshotName(e.dataTransfer.files[0].name);
    }
  };

  const clearScreenshot = (e: React.MouseEvent) => {
    e.stopPropagation();
    setScreenshotName(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) {
      alert('Please select an account first.');
      return;
    }
    onSave({
      pair,
      dir,
      entry,
      exit,
      lotSize,
      stopLoss,
      takeProfit,
      result,
      rMultiple: rMultiple || '0.0',
      pnl: pnl || '0',
      session,
      timeframe,
      setupTag,
      entryRulesFollowed,
      entryRulesReason: entryRulesFollowed ? undefined : entryRulesReason,
      exitRulesFollowed,
      exitRulesReason: exitRulesFollowed ? undefined : exitRulesReason,
      riskRulesFollowed,
      riskRulesReason: riskRulesFollowed ? undefined : riskRulesReason,
      preTradeNotes,
      postTradeNotes,
      screenshotName,
      accountId
    });
    resetForm();
  };

  const resetForm = () => {
    if (accounts && accounts.length > 0) {
      const active = accounts.find(a => a.isActive);
      setAccountId(active ? active.id : accounts[0].id);
    } else {
      setAccountId('');
    }
    setPair('EUR/USD');
    setDir('BUY');
    setEntry('');
    setExit('');
    setLotSize('');
    setStopLoss('');
    setTakeProfit('');
    setResult('Win');
    setRMultiple('');
    setPnl('');
    setSession('London');
    setTimeframe('H1');
    setSetupTag('');
    setEntryRulesFollowed(true);
    setEntryRulesReason('');
    setExitRulesFollowed(true);
    setExitRulesReason('');
    setRiskRulesFollowed(true);
    setRiskRulesReason('');
    setPreTradeNotes('');
    setPostTradeNotes('');
    setScreenshotName(undefined);
  };
  // Filter assets based on search query
  const filteredAssets = ASSETS.filter(a =>
    a.symbol.toLowerCase().includes(pairSearch.toLowerCase()) ||
    a.name.toLowerCase().includes(pairSearch.toLowerCase()) ||
    a.category.toLowerCase().includes(pairSearch.toLowerCase())
  );

  // Group filtered assets by category
  const assetsByCategory = ASSET_CATEGORIES.reduce((acc, cat) => {
    const list = filteredAssets.filter(a => a.category === cat);
    if (list.length > 0) {
      acc[cat] = list;
    }
    return acc;
  }, {} as Record<string, typeof ASSETS>);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Dark Backdrop Overlay */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity duration-300 ${
          animate ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-in Panel Container */}
      <div
        className={`relative h-full w-full sm:w-[55%] md:w-[45%] bg-[#0D0D0D] border-l border-[#C9A84C]/15 flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform z-10 shadow-2xl shadow-black ${
          animate ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* ================= STATIC HEADER ================= */}
        <div className="px-6 py-5 border-b border-[#C9A84C]/10 flex justify-between items-center bg-[#0D0D0D] shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-300 tracking-widest uppercase flex items-center">
              <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full mr-2" />
              Log a New Trade
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">Record exit metrics and behavioral parameters</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ================= SCROLLABLE FORM BODY ================= */}
        {!accounts || accounts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none space-y-4">
            <div className="p-4 rounded-full bg-zinc-900/50 border border-zinc-800 text-zinc-600">
              <Info className="h-8 w-8 text-[#C9A84C] animate-pulse" />
            </div>
            <div className="space-y-2 max-w-xs">
              <p className="text-sm font-semibold text-zinc-300 font-sans">No Trading Accounts Found</p>
              <p className="text-xs text-zinc-500 font-light leading-relaxed font-sans">
                You need to create a trading account first before you can log any trades.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToAccounts}
              className="px-5 py-2 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-xs font-bold uppercase tracking-wider hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all focus:outline-none cursor-pointer"
            >
              Go to Accounts Page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            
            {/* ACCOUNT SELECTOR */}
            <div className="space-y-1.5">
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Trading Account *</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] hover:border-[#C9A84C]/30 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer font-medium"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id} className="bg-[#101010] text-[#E8E8E8]">
                    {acc.name} ({acc.accountType} - ${acc.startingBalance.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {/* SECTION 1 — TRADE DETAILS */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                Section 1 — Trade Details
              </h3>

            <div className="grid grid-cols-2 gap-4">
              {/* Currency Pair Custom Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Currency Pair</label>
                <button
                  type="button"
                  onClick={() => setIsPairDropdownOpen(!isPairDropdownOpen)}
                  className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-left text-[#E8E8E8] flex justify-between items-center hover:border-[#C9A84C]/30 focus:outline-none transition-all"
                >
                  <span>{pair}</span>
                  <span className="text-zinc-500">▼</span>
                </button>

                {isPairDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#101010] border border-[#C9A84C]/20 rounded-lg shadow-2xl z-50 overflow-hidden">
                    <div className="p-2 border-b border-zinc-900 flex items-center bg-[#141414]/50">
                      <Search className="h-3.5 w-3.5 text-zinc-500 mr-2 shrink-0" />
                      <input
                        type="text"
                        placeholder="Search Pair..."
                        value={pairSearch}
                        onChange={(e) => setPairSearch(e.target.value)}
                        className="bg-transparent text-xs text-[#E8E8E8] focus:outline-none w-full placeholder-zinc-600"
                      />
                    </div>
                    <div className="max-h-52 overflow-y-auto text-xs py-1 scrollbar-thin">
                      {Object.keys(assetsByCategory).length > 0 ? (
                        Object.entries(assetsByCategory).map(([category, list]) => (
                          <div key={category} className="mb-1.5 last:mb-0">
                            <div className="px-3 py-1 text-[9px] font-bold text-[#C9A84C] uppercase tracking-wider bg-[#141414] sticky top-0 backdrop-blur-sm select-none z-10">
                              {category}
                            </div>
                            <ul className="py-0.5">
                              {list.map((a) => (
                                <li
                                  key={a.symbol}
                                  onClick={() => {
                                    setPair(a.symbol);
                                    setIsPairDropdownOpen(false);
                                    setPairSearch('');
                                  }}
                                  className={`px-4 py-1.5 cursor-pointer transition-colors hover:bg-[#C9A84C]/10 flex items-center justify-between ${
                                    pair === a.symbol ? 'text-[#C9A84C] bg-[#C9A84C]/5 font-medium' : 'text-zinc-400 hover:text-zinc-200'
                                  }`}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-semibold tracking-wide text-zinc-200">{a.symbol}</span>
                                    <span className="text-[9px] text-zinc-500 font-light mt-0.5">{a.name}</span>
                                  </div>
                                  {pair === a.symbol && <Check className="h-3.5 w-3.5 text-[#C9A84C] shrink-0 ml-2" />}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-zinc-600 italic">No matches</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Direction Custom Toggles */}
              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Direction</label>
                <div className="grid grid-cols-2 gap-2 h-9">
                  <button
                    type="button"
                    onClick={() => setDir('BUY')}
                    className={`rounded-lg border text-xs font-semibold tracking-wider transition-all focus:outline-none ${
                      dir === 'BUY'
                        ? 'bg-emerald-950/20 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-950/10'
                        : 'bg-[#141414] border-white/10 text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => setDir('SELL')}
                    className={`rounded-lg border text-xs font-semibold tracking-wider transition-all focus:outline-none ${
                      dir === 'SELL'
                        ? 'bg-red-950/20 border-red-500 text-red-400 shadow-md shadow-red-950/10'
                        : 'bg-[#141414] border-white/10 text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    SELL
                  </button>
                </div>
              </div>
            </div>

            {/* Price points grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Entry Price</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.0000"
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                  required
                  className="w-full h-9 px-3 rounded-lg glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Exit Price</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.0000"
                  value={exit}
                  onChange={(e) => setExit(e.target.value)}
                  required
                  className="w-full h-9 px-3 rounded-lg glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Lot Size</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1.0"
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  required
                  className="w-full h-9 px-3 rounded-lg glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Stop Loss (SL)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.0000"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg glass-input text-xs"
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Take Profit (TP)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.0000"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg glass-input text-xs"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2 — RESULT */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
              Section 2 — Result
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Result Select Toggle Buttons */}
              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Outcome</label>
                <div className="grid grid-cols-3 gap-1.5 h-9 bg-[#101010] p-1 rounded-lg border border-white/5">
                  {(['Win', 'Loss', 'Breakeven'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setResult(r)}
                      className={`rounded-md text-[10px] font-semibold transition-all focus:outline-none ${
                        result === r
                          ? r === 'Win'
                            ? 'bg-[#C9A84C] text-[#1E1A0E] shadow'
                            : r === 'Loss'
                              ? 'bg-red-950/40 border border-red-500/30 text-red-400'
                              : 'bg-zinc-800 text-zinc-300'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* R-Multiple and P&L */}
              <div className="grid grid-cols-2 gap-3">
                {/* R-Multiple */}
                <div>
                  <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">R-Multiple</label>
                  <div className="relative flex items-center">
                    <input
                      type="number"
                      step="0.1"
                      placeholder="2.0"
                      value={rMultiple}
                      onChange={(e) => setRMultiple(e.target.value)}
                      className="w-full h-9 pl-3 pr-7 rounded-lg glass-input text-xs"
                    />
                    <span className="absolute right-3 text-[10px] text-zinc-500 font-semibold uppercase">R</span>
                  </div>
                </div>

                {/* P&L */}
                <div>
                  <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">P&L Amount</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-[10px] text-zinc-500 font-semibold font-mono">$</span>
                    <input
                      type="number"
                      placeholder="0"
                      value={pnl}
                      onChange={(e) => setPnl(e.target.value)}
                      className="w-full h-9 pl-7 pr-3 rounded-lg glass-input text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3 — CONTEXT */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
              Section 3 — Context
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {/* Session Dropdown */}
              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Trading Session</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] hover:border-[#C9A84C]/30 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
                >
                  <option value="Asian">Asian</option>
                  <option value="London">London</option>
                  <option value="New York">New York</option>
                  <option value="Overlap">Overlap</option>
                </select>
              </div>

              {/* Timeframe Dropdown */}
              <div>
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Chart Timeframe</label>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] hover:border-[#C9A84C]/30 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
                >
                  <option value="M1">M1</option>
                  <option value="M5">M5</option>
                  <option value="M15">M15</option>
                  <option value="M30">M30</option>
                  <option value="H1">H1</option>
                  <option value="H4">H4</option>
                  <option value="D1">D1</option>
                </select>
              </div>
            </div>

            {/* Setup Tag with suggestion chips */}
            <div>
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Setup Tag</label>
              <input
                type="text"
                placeholder="e.g. Liquidity Sweep"
                value={setupTag}
                onChange={(e) => setSetupTag(e.target.value)}
                className="w-full h-9 px-3 rounded-lg glass-input text-xs"
              />
              {/* Suggestion Chips */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {SETUP_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSetupTag(chip)}
                    className="px-2 py-0.5 rounded bg-[#141414] hover:bg-[#C9A84C]/10 border border-white/5 hover:border-[#C9A84C]/20 text-[9px] text-zinc-500 hover:text-zinc-300 transition-all focus:outline-none"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 4 — RULE COMPLIANCE */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              Section 4 — Rule Compliance
              <span title="Rules mapped to strategy model specs" className="cursor-help flex items-center">
                <Info className="h-3 w-3 text-zinc-600 ml-1.5" />
              </span>
            </h3>

            <div className="space-y-3.5 bg-[#141414]/20 border border-zinc-900 rounded-xl p-4">
              {/* Entry Rule Toggle */}
              <div className="flex flex-col">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400 font-medium">Followed Entry Rules</span>
                  {/* Sliding Custom Switch */}
                  <div
                    onClick={() => setEntryRulesFollowed(!entryRulesFollowed)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-pointer ${
                      entryRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                        entryRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </div>
                </div>
                {!entryRulesFollowed && (
                  <div className="mt-2.5 animate-fade-in">
                    <input
                      type="text"
                      placeholder="What happened? (Optional reason)"
                      value={entryRulesReason}
                      onChange={(e) => setEntryRulesReason(e.target.value)}
                      className="w-full h-8 px-3 rounded-lg bg-[#0c0c0c] border border-red-900/30 text-xs text-zinc-300 placeholder-zinc-700 focus:border-[#C9A84C] focus:outline-none transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Exit Rule Toggle */}
              <div className="flex flex-col border-t border-zinc-900/50 pt-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400 font-medium">Followed Exit Rules</span>
                  {/* Sliding Custom Switch */}
                  <div
                    onClick={() => setExitRulesFollowed(!exitRulesFollowed)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-pointer ${
                      exitRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                        exitRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </div>
                </div>
                {!exitRulesFollowed && (
                  <div className="mt-2.5 animate-fade-in">
                    <input
                      type="text"
                      placeholder="What happened? (Optional reason)"
                      value={exitRulesReason}
                      onChange={(e) => setExitRulesReason(e.target.value)}
                      className="w-full h-8 px-3 rounded-lg bg-[#0c0c0c] border border-red-900/30 text-xs text-zinc-300 placeholder-zinc-700 focus:border-[#C9A84C] focus:outline-none transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Risk Rule Toggle */}
              <div className="flex flex-col border-t border-zinc-900/50 pt-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400 font-medium">Followed Risk Rules</span>
                  {/* Sliding Custom Switch */}
                  <div
                    onClick={() => setRiskRulesFollowed(!riskRulesFollowed)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-pointer ${
                      riskRulesFollowed ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                        riskRulesFollowed ? 'translate-x-[18px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </div>
                </div>
                {!riskRulesFollowed && (
                  <div className="mt-2.5 animate-fade-in">
                    <input
                      type="text"
                      placeholder="What happened? (Optional reason)"
                      value={riskRulesReason}
                      onChange={(e) => setRiskRulesReason(e.target.value)}
                      className="w-full h-8 px-3 rounded-lg bg-[#0c0c0c] border border-red-900/30 text-xs text-zinc-300 placeholder-zinc-700 focus:border-[#C9A84C] focus:outline-none transition-all"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 5 — NOTES & PROOF */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
              Section 5 — Notes & Proof
            </h3>

            {/* Pre Trade notes */}
            <div>
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Pre-Trade Notes</label>
              <textarea
                placeholder="Why did you take this trade?"
                value={preTradeNotes}
                onChange={(e) => setPreTradeNotes(e.target.value)}
                rows={3}
                className="w-full p-3 rounded-lg glass-input text-xs resize-none"
              />
            </div>

            {/* Post Trade notes */}
            <div>
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Post-Trade Notes</label>
              <textarea
                placeholder="What did you learn?"
                value={postTradeNotes}
                onChange={(e) => setPostTradeNotes(e.target.value)}
                rows={3}
                className="w-full p-3 rounded-lg glass-input text-xs resize-none"
              />
            </div>

            {/* Screenshot Upload Dropzone */}
            <div>
              <label className="block text-[9px] text-zinc-500 uppercase tracking-wider mb-1.5 font-medium">Proof (Chart Screenshot)</label>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              <div
                onClick={triggerFileSelect}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="border border-dashed border-zinc-800 hover:border-[#C9A84C]/40 bg-[#141414]/20 hover:bg-[#141414]/40 rounded-xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center space-y-2 group"
              >
                <UploadCloud className="h-6 w-6 text-zinc-500 group-hover:text-[#C9A84C] transition-colors" />
                <div>
                  <p className="text-xs text-zinc-400 group-hover:text-zinc-300">Drop chart screenshot or click to upload</p>
                  <p className="text-[9px] text-zinc-600 mt-0.5">Supports PNG, JPG, or WebP</p>
                </div>

                {screenshotName && (
                  <div
                    onClick={(e) => e.stopPropagation()} // Prevent trigger select when clicking chip
                    className="inline-flex items-center space-x-1.5 bg-[#C9A84C]/10 border border-[#C9A84C]/25 text-[10px] text-[#C9A84C] px-2.5 py-1 rounded-full mt-2 font-medium"
                  >
                    <File className="h-3 w-3" />
                    <span className="truncate max-w-[150px]">{screenshotName}</span>
                    <button
                      type="button"
                      onClick={clearScreenshot}
                      className="hover:text-white transition-colors ml-1 focus:outline-none"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          </form>
        )}

        {/* ================= STATIC BOTTOM ACTIONS ================= */}
        <div className="px-6 py-4 border-t border-[#C9A84C]/10 flex justify-between items-center bg-[#0D0D0D] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="text-[10px] text-zinc-500 hover:text-[#C9A84C] transition-colors cursor-pointer font-bold uppercase tracking-widest focus:outline-none"
          >
            Cancel
          </button>
          {accounts && accounts.length > 0 && (
            <button
              type="submit"
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-xs font-semibold hover:bg-[#DFBE64] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none"
            >
              Save Trade
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
