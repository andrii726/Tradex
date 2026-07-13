import { useState, useMemo } from 'react';
import { Search, ArrowUpRight, ArrowDownRight, ArrowLeft, ArrowRight, ShieldAlert } from 'lucide-react';
import type { TradeRecord } from './mockTradesData';

interface TradesTabProps {
  trades: TradeRecord[];
  onViewTrade: (trade: TradeRecord) => void;
}

export const TradesTab = ({ trades, onViewTrade }: TradesTabProps) => {
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPair, setSelectedPair] = useState('All');
  const [selectedOutcome, setSelectedOutcome] = useState('All');
  const [selectedSession, setSelectedSession] = useState('All');
  const [selectedDateRange, setSelectedDateRange] = useState('All'); // '7D' | '30D' | '90D' | 'All'
  const [sortOrder, setSortOrder] = useState('Newest'); // 'Newest' | 'Oldest' | 'HighPnl' | 'LowPnl'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Clear all filters
  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedPair('All');
    setSelectedOutcome('All');
    setSelectedSession('All');
    setSelectedDateRange('All');
    setSortOrder('Newest');
    setCurrentPage(1);
  };

  // Get list of unique pairs for dropdown
  const uniquePairs = useMemo(() => {
    const pairs = new Set(trades.map(t => t.pair));
    return ['All', ...Array.from(pairs)];
  }, [trades]);

  // Filter & Sort Logic
  const filteredAndSortedTrades = useMemo(() => {
    return trades
      .filter((trade) => {
        // 1. Text Search (Pair or Tag)
        const matchSearch =
          trade.pair.toLowerCase().includes(searchQuery.toLowerCase()) ||
          trade.setupTag.toLowerCase().includes(searchQuery.toLowerCase());

        // 2. Pair filter
        const matchPair = selectedPair === 'All' || trade.pair === selectedPair;

        // 3. Outcome filter
        const matchOutcome = selectedOutcome === 'All' || trade.result === selectedOutcome;

        // 4. Session filter
        const matchSession = selectedSession === 'All' || trade.session === selectedSession;

        // 5. Date Range filter (using local current time 2026-06-17)
        let matchDate = true;
        if (selectedDateRange !== 'All') {
          const tradeTime = new Date(trade.date).getTime();
          const anchorTime = new Date('2026-06-17').getTime();
          const diffDays = (anchorTime - tradeTime) / (1000 * 60 * 60 * 24);

          if (selectedDateRange === '7D') {
            matchDate = diffDays <= 7;
          } else if (selectedDateRange === '30D') {
            matchDate = diffDays <= 30;
          } else if (selectedDateRange === '90D') {
            matchDate = diffDays <= 90;
          }
        }

        return matchSearch && matchPair && matchOutcome && matchSession && matchDate;
      })
      .sort((a, b) => {
        // Sort helper for P&L values (Loss is negative)
        const getPnlVal = (t: TradeRecord) => {
          const val = Number(t.pnl);
          return t.result === 'Loss' ? -val : val;
        };

        if (sortOrder === 'Oldest') {
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortOrder === 'HighPnl') {
          return getPnlVal(b) - getPnlVal(a);
        } else if (sortOrder === 'LowPnl') {
          return getPnlVal(a) - getPnlVal(b);
        } else {
          // Default: Newest First
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
      });
  }, [trades, searchQuery, selectedPair, selectedOutcome, selectedSession, selectedDateRange, sortOrder]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredAndSortedTrades.length / itemsPerPage) || 1;
  const paginatedTrades = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedTrades.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedTrades, currentPage]);

  const handleRowClick = (trade: TradeRecord) => {
    onViewTrade(trade);
  };

  if (trades.length === 0) {
    return (
      <div className="glass-panel rounded-xl p-12 text-center flex flex-col items-center justify-center space-y-4 select-none">
        <div className="p-4 rounded-full bg-zinc-900/50 border border-zinc-800 text-zinc-600">
          <ShieldAlert className="h-8 w-8 animate-pulse" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="text-sm font-semibold text-zinc-300">No Audited Trade Logs</h3>
          <p className="text-xs text-zinc-500 font-light leading-relaxed">
            You haven't logged any trades yet. Click the <span className="text-[#C9A84C] font-medium">Log Trade</span> button in the top header to record your first audit entry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* ================= FILTER / SEARCH BAR ================= */}
      <div className="glass-panel rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 select-none">
        
        {/* Search Input */}
        <div className="relative col-span-1 sm:col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by pair or setup..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none"
          />
        </div>

        {/* Currency Pair Dropdown */}
        <div>
          <select
            value={selectedPair}
            onChange={(e) => {
              setSelectedPair(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-400 focus:text-zinc-200 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Pairs</option>
            {uniquePairs.filter(p => p !== 'All').map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Outcome Dropdown */}
        <div>
          <select
            value={selectedOutcome}
            onChange={(e) => {
              setSelectedOutcome(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-400 focus:text-zinc-200 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Outcomes</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
            <option value="Breakeven">Breakeven</option>
          </select>
        </div>

        {/* Session Dropdown */}
        <div>
          <select
            value={selectedSession}
            onChange={(e) => {
              setSelectedSession(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-400 focus:text-zinc-200 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Sessions</option>
            <option value="Asian">Asian</option>
            <option value="London">London</option>
            <option value="New York">New York</option>
            <option value="Overlap">Overlap</option>
          </select>
        </div>

        {/* Date Range Dropdown */}
        <div>
          <select
            value={selectedDateRange}
            onChange={(e) => {
              setSelectedDateRange(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-400 focus:text-zinc-200 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer"
          >
            <option value="All">All Time</option>
            <option value="7D">Last 7 Days</option>
            <option value="30D">Last 30 Days</option>
            <option value="90D">Last 90 Days</option>
          </select>
        </div>

        {/* Sorting Dropdown */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-6 flex justify-end items-center space-x-2 pt-2 border-t border-zinc-900/60 lg:border-t-0 lg:pt-0">
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Sort By:</span>
          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setCurrentPage(1);
            }}
            className="h-8 px-2.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-300 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer font-medium"
          >
            <option value="Newest">Newest First</option>
            <option value="Oldest">Oldest First</option>
            <option value="HighPnl">Highest P&L</option>
            <option value="LowPnl">Lowest P&L</option>
          </select>
        </div>

      </div>

      {/* ================= DATA TABLE CARD ================= */}
      <div className="glass-panel rounded-xl overflow-hidden shadow-2xl relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#C9A84C]/10 bg-[#060606]/60 text-[9px] text-zinc-500 uppercase tracking-widest font-semibold">
                <th className="py-4 px-5">Pair</th>
                <th className="py-4 px-4">Direction</th>
                <th className="py-4 px-4">Price Range</th>
                <th className="py-4 px-4">Lots</th>
                <th className="py-4 px-4">R-Multiple</th>
                <th className="py-4 px-4">P&L Amount</th>
                <th className="py-4 px-4">Session</th>
                <th className="py-4 px-4 text-center">Compliance</th>
                <th className="py-4 px-5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/40 text-xs">
              {paginatedTrades.length > 0 ? (
                paginatedTrades.map((trade) => {
                  return (
                    <tr
                      key={trade.id}
                      onClick={() => handleRowClick(trade)}
                      className="hover:bg-[#C9A84C]/5 active:bg-[#C9A84C]/10 hover:scale-[1.006] transition-all duration-200 cursor-pointer text-zinc-300 font-light"
                    >
                      {/* Pair */}
                      <td className="py-4 px-5 font-semibold text-[#E8E8E8]">{trade.pair}</td>
                      
                      {/* Direction */}
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] tracking-wider uppercase font-semibold ${
                          trade.dir === 'BUY' ? 'text-emerald-400 bg-emerald-950/20' : 'text-red-400 bg-red-950/20'
                        }`}>
                          {trade.dir}
                        </span>
                      </td>
                      
                      {/* Entry -> Exit */}
                      <td className="py-4 px-4 font-mono text-[10px] text-zinc-400">{trade.entry} → {trade.exit}</td>
                      
                      {/* Lots */}
                      <td className="py-4 px-4 font-mono text-[10px] text-zinc-400">{trade.lotSize}</td>
                      
                      {/* R-Multiple */}
                      <td className="py-4 px-4 font-semibold">
                        <span className={
                          trade.result === 'Win' ? 'text-[#C9A84C]' : trade.result === 'Loss' ? 'text-red-400/90' : 'text-zinc-500'
                        }>
                          {trade.result === 'Breakeven' ? '0.0 R' : trade.result === 'Win' ? `+${trade.rMultiple} R` : `-${trade.rMultiple} R`}
                        </span>
                      </td>
                      
                      {/* P&L */}
                      <td className="py-4 px-4 font-mono font-medium">
                        <span className={`inline-flex items-center ${
                          trade.result === 'Win' ? 'text-[#C9A84C]' : trade.result === 'Loss' ? 'text-red-400/90' : 'text-zinc-500'
                        }`}>
                          {trade.result === 'Win' ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : trade.result === 'Loss' ? <ArrowDownRight className="h-3 w-3 mr-0.5" /> : null}
                          {trade.result === 'Breakeven' ? '$0' : trade.result === 'Win' ? `+$${Number(trade.pnl).toLocaleString()}` : `-$${Number(Math.abs(Number(trade.pnl))).toLocaleString()}`}
                        </span>
                      </td>
                      
                      {/* Session */}
                      <td className="py-4 px-4 text-zinc-400">{trade.session}</td>
                      
                      {/* Compliance Indicators */}
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center space-x-1">
                          {/* Entry dot */}
                          <span 
                            title={trade.entryRulesFollowed ? "Entry rules followed" : `Entry broken: ${trade.entryRulesReason || 'No details'}`}
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[7px] font-bold border transition-colors ${
                              trade.entryRulesFollowed 
                                ? 'bg-[#C9A84C]/15 border-[#C9A84C]/45 text-[#C9A84C]' 
                                : 'bg-red-950/15 border-red-900/40 text-red-400'
                            }`}
                          >
                            En
                          </span>
                          
                          {/* Exit dot */}
                          <span 
                            title={trade.exitRulesFollowed ? "Exit rules followed" : `Exit broken: ${trade.exitRulesReason || 'No details'}`}
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[7px] font-bold border transition-colors ${
                              trade.exitRulesFollowed 
                                ? 'bg-[#C9A84C]/15 border-[#C9A84C]/45 text-[#C9A84C]' 
                                : 'bg-red-950/15 border-red-900/40 text-red-400'
                            }`}
                          >
                            Ex
                          </span>
                          
                          {/* Risk dot */}
                          <span 
                            title={trade.riskRulesFollowed ? "Risk parameters followed" : `Risk broken: ${trade.riskRulesReason || 'No details'}`}
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[7px] font-bold border transition-colors ${
                              trade.riskRulesFollowed 
                                ? 'bg-[#C9A84C]/15 border-[#C9A84C]/45 text-[#C9A84C]' 
                                : 'bg-red-950/15 border-red-900/40 text-red-400'
                            }`}
                          >
                            Ri
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-5 text-right font-light text-zinc-500 font-mono text-[10px]">{trade.date}</td>
                    </tr>
                  );
                })
              ) : (
                /* EMPTY STATE TR */
                <tr>
                  <td colSpan={9} className="py-16 text-center select-none">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="p-3.5 rounded-full bg-zinc-900/50 border border-zinc-800 text-zinc-600">
                        <ShieldAlert className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-zinc-400">No trades match your filters</p>
                        <p className="text-[10px] text-zinc-600">Try broadening your search query or reset filters</p>
                      </div>
                      <button
                        onClick={handleClearFilters}
                        className="text-xs font-bold text-[#C9A84C] hover:text-[#DFBE64] hover:underline transition-colors mt-2 focus:outline-none"
                      >
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ================= PAGINATION ACTIONS BAR ================= */}
        {filteredAndSortedTrades.length > 0 && (
          <div className="px-5 py-4 border-t border-zinc-900 bg-[#0A0A0A]/40 flex justify-between items-center select-none text-zinc-500 text-[10px] font-medium shrink-0">
            <div>
              Showing <span className="font-semibold text-zinc-400">{Math.min(filteredAndSortedTrades.length, (currentPage - 1) * itemsPerPage + 1)}</span> to{' '}
              <span className="font-semibold text-zinc-400">
                {Math.min(filteredAndSortedTrades.length, currentPage * itemsPerPage)}
              </span>{' '}
              of <span className="font-semibold text-zinc-400">{filteredAndSortedTrades.length}</span> trades
            </div>
            
            <div className="flex items-center space-x-3.5">
              <span className="text-zinc-600">
                Page <span className="text-zinc-400">{currentPage}</span> of <span className="text-zinc-400">{totalPages}</span>
              </span>
              
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded bg-[#141414] border border-white/5 disabled:opacity-30 disabled:hover:bg-[#141414] disabled:hover:text-zinc-500 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors focus:outline-none disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded bg-[#141414] border border-white/5 disabled:opacity-30 disabled:hover:bg-[#141414] disabled:hover:text-zinc-500 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors focus:outline-none disabled:cursor-not-allowed"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
