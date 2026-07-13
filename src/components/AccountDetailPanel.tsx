import { useState, useEffect, useMemo } from 'react';
import { X, Sliders, Clock, Check, Trash2 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import type { TradeRecord } from './mockTradesData';
import type { Account } from './DashboardScreen';

interface AccountDetailPanelProps {
  account: Account | null;
  isOpen: boolean;
  onClose: () => void;
  accountTrades: TradeRecord[];
  onSwitchAccount: (id: string) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  isOnlyAccount: boolean;
}

export const AccountDetailPanel = ({
  account,
  isOpen,
  onClose,
  accountTrades,
  onSwitchAccount,
  onDeleteAccount,
  isOnlyAccount
}: AccountDetailPanelProps) => {
  const [animate, setAnimate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmDelete(false);
      const timer = setTimeout(() => setAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
    }
  }, [isOpen]);

  // Filter trades and calculate equity curve
  const chartData = useMemo(() => {
    if (!account) return [];
    const baseBalance = account.startingBalance;
    if (accountTrades.length === 0) {
      return [
        { date: 'Start', equity: baseBalance },
        { date: 'Now', equity: baseBalance }
      ];
    }

    const sortedTrades = [...accountTrades].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let running = baseBalance;
    const points = [{ date: 'Start', equity: baseBalance }];

    sortedTrades.forEach((t) => {
      const val = Number(t.pnl) || 0;
      const change = t.result === 'Win' ? val : t.result === 'Loss' ? -val : 0;
      running += change;
      let dateStr = '';
      try {
        const d = new Date(t.date);
        dateStr = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
      } catch (e) {
        dateStr = t.date;
      }
      points.push({ date: dateStr, equity: Math.round(running) });
    });

    return points;
  }, [account, accountTrades]);

  if (!isOpen || !account) return null;

  // Compute stats
  const totalTrades = accountTrades.length;
  const wins = accountTrades.filter(t => t.result === 'Win');
  const winRate = totalTrades > 0 ? Math.round((wins.length / totalTrades) * 100) : 0;

  const rMultiples = accountTrades.map(t => {
    const r = parseFloat(t.rMultiple) || 0;
    return t.result === 'Win' ? r : t.result === 'Loss' ? -r : 0;
  });
  const avgR = totalTrades > 0 ? parseFloat((rMultiples.reduce((a, b) => a + b, 0) / totalTrades).toFixed(2)) : 0;

  const netPnl = accountTrades.reduce((acc, t) => {
    const pnlVal = Number(t.pnl) || 0;
    return t.result === 'Win' ? acc + pnlVal : t.result === 'Loss' ? acc - pnlVal : acc;
  }, 0);

  const currentBalance = account.startingBalance + netPnl;

  const handleActivate = async () => {
    setIsActivating(true);
    await onSwitchAccount(account.id);
    setIsActivating(false);
    onClose();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDeleteAccount(account.id);
    setIsDeleting(false);
    onClose();
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#101010] border border-[#C9A84C]/25 rounded-lg p-2 text-[10px] shadow-xl">
          <p className="text-zinc-500 font-light uppercase tracking-wider">{payload[0].payload.date}</p>
          <p className="text-zinc-200 mt-0.5">
            Equity: <span className="text-[#C9A84C] font-semibold">${payload[0].value.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Backdrop overlay */}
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
            <div className="flex items-center space-x-2.5">
              <h2 className="text-base font-bold text-[#E8E8E8] tracking-wide truncate max-w-[200px]">
                {account.name}
              </h2>
              <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                account.accountType === 'Prop Firm'
                  ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20'
                  : account.accountType === 'Live'
                    ? 'text-emerald-400 bg-emerald-950/20 border border-emerald-500/10'
                    : 'text-blue-400 bg-blue-950/20 border border-blue-500/10'
              }`}>
                {account.accountType}
              </span>
            </div>
            <p className="text-[10px] text-zinc-500 mt-0.5">Account Overview & Historical Analytics</p>
          </div>

          <div className="flex items-center space-x-3">
            {account.isActive ? (
              <span className="flex items-center space-x-1 px-2.5 py-1 bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] text-[9px] font-bold uppercase tracking-wider rounded-lg">
                <Check className="h-3 w-3" />
                <span>Active</span>
              </span>
            ) : (
              <button
                onClick={handleActivate}
                disabled={isActivating}
                className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:border-[#C9A84C]/35 text-zinc-400 hover:text-[#C9A84C] text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer"
              >
                {isActivating ? 'Activating...' : 'Set Active'}
              </button>
            )}

            {!isOnlyAccount && (
              <div className="relative">
                {!confirmDelete ? (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="p-1.5 border border-red-950 bg-red-950/5 hover:bg-red-950/20 text-red-400/80 hover:text-red-400 rounded-lg transition-all focus:outline-none cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="flex items-center space-x-1.5 bg-[#141414] border border-red-500/20 rounded-lg p-1 absolute right-0 top-0 translate-y-[-5%] z-50">
                    <button
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-[8px] font-bold uppercase tracking-wider rounded focus:outline-none"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[8px] font-bold uppercase tracking-wider rounded focus:outline-none"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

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
          
          {/* SECTION 1: DOCK STATISTICS */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Starting Balance</span>
              <span className="text-base font-semibold text-zinc-300 block mt-1 font-mono">${account.startingBalance.toLocaleString()}</span>
            </div>
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Current Balance</span>
              <span className="text-base font-bold text-[#E8E8E8] block mt-1 font-mono">${currentBalance.toLocaleString()}</span>
            </div>
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Total P&L</span>
              <span className={`text-base font-bold block mt-1 font-mono ${netPnl >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                {netPnl >= 0 ? `+$${netPnl.toLocaleString()}` : `-$${Math.abs(netPnl).toLocaleString()}`}
              </span>
            </div>
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Win Rate</span>
              <span className="text-base font-semibold text-zinc-300 block mt-1">{winRate}%</span>
            </div>
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Average R</span>
              <span className={`text-base font-semibold block mt-1 ${avgR >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                {avgR >= 0 ? `+${avgR}` : avgR} R
              </span>
            </div>
            <div className="glass-panel border-zinc-900 rounded-xl p-4">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Total Trades</span>
              <span className="text-base font-semibold text-zinc-300 block mt-1 font-mono">{totalTrades} Logs</span>
            </div>
          </div>

          {/* SECTION 2: PROP FIRM SPECIFIC TARGETS */}
          {account.accountType === 'Prop Firm' && account.profitTarget && (
            <div className="space-y-4 bg-[#C9A84C]/2 border border-[#C9A84C]/25 rounded-xl p-4 select-none">
              <div className="space-y-2">
                <div className="flex justify-between items-end text-xs">
                  <span className="text-zinc-500 uppercase tracking-wider font-semibold text-[8px]">Profit Target Progress</span>
                  <span className="font-semibold text-zinc-200">
                    ${netPnl.toLocaleString()} / ${account.profitTarget.toLocaleString()}{' '}
                    <span className="text-[#C9A84C]">
                      ({account.profitTarget > 0 ? Math.max(0, parseFloat(((netPnl / account.profitTarget) * 100).toFixed(1))) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C9A84C] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, account.profitTarget > 0 ? (netPnl / account.profitTarget) * 100 : 0))}%` }}
                  />
                </div>
              </div>

              {account.maxDrawdownLimit && (() => {
                const floorBalance = account.startingBalance - account.maxDrawdownLimit;
                const isViolated = currentBalance <= floorBalance;
                const isWarning = !isViolated && (currentBalance - floorBalance) < account.startingBalance * 0.05;
                return (
                  <div className="flex justify-between items-center bg-[#0d0d0d] border border-zinc-900 rounded-lg p-3 mt-3">
                    <div>
                      <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Max Drawdown Floor</span>
                      <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">
                        ${currentBalance.toLocaleString()} / ${floorBalance.toLocaleString()} floor
                      </span>
                    </div>
                    <div>
                      {isViolated ? (
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-red-950/40 border border-red-500/30 text-red-400 uppercase tracking-wider">
                          Violated
                        </span>
                      ) : isWarning ? (
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-amber-950/40 border border-amber-500/30 text-amber-400 uppercase tracking-wider animate-pulse">
                          Warning
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-emerald-950/25 border border-emerald-500/20 text-emerald-400 uppercase tracking-wider">
                          Safe
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* SECTION 3: EQUITY CURVE */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Sliders className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Account Equity Performance
            </h3>
            <div className="w-full h-[180px] bg-[#141414]/10 border border-zinc-900 rounded-xl p-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="detailEquityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#8A6E2D" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#333333"
                    tick={{ fill: '#666666', fontSize: 8 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#333333"
                    tick={{ fill: '#666666', fontSize: 8 }}
                    axisLine={false}
                    tickLine={false}
                    domain={['dataMin - 100', 'dataMax + 100']}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke="#C9A84C"
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill="url(#detailEquityGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SECTION 4: RECENT TRADES */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-1.5 flex items-center">
              <Clock className="h-3.5 w-3.5 mr-1 text-[#C9A84C]" /> Account Trade History
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5 scrollbar-thin">
              {accountTrades.length > 0 ? (
                accountTrades.slice(0, 5).map((trade, idx) => {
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
                  No trades logged under this account yet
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
