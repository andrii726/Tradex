import { useMemo } from 'react';
import { ShieldAlert, AlertTriangle, Check } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, Cell } from 'recharts';
import type { TradeRecord } from './mockTradesData';
import type { Account } from './DashboardScreen';
import type { OnboardingData } from './OnboardingFlow';
import { AnimatedCounter } from './AnimatedCounter';

interface RiskTabProps {
  activeAccount: Account | null;
  trades: TradeRecord[];
  userProfile: OnboardingData | null;
}

export const RiskTab = ({ activeAccount, trades, userProfile }: RiskTabProps) => {
  // Formatters for count-up animations
  const formatCurrency = (val: number) => `$${Math.round(val).toLocaleString()}`;
  const formatPercent = (val: number) => `${val.toFixed(1)}%`;
  const formatInt = (val: number) => String(Math.round(val));
  const formatFloat = (val: number) => val.toFixed(1);

  // Filter trades for the active account
  const accountTrades = useMemo(() => {
    if (!activeAccount) return [];
    return trades.filter((t) => t.accountId === activeAccount.id);
  }, [trades, activeAccount]);

  // Calculations for Net P&L & Equity
  const stats = useMemo(() => {
    if (!activeAccount) return { netPnl: 0, currentBalance: 0, winRate: 0 };
    
    const netPnl = accountTrades.reduce((acc, t) => {
      const val = Number(t.pnl) || 0;
      return t.result === 'Win' ? acc + val : t.result === 'Loss' ? acc - val : acc;
    }, 0);

    const currentBalance = activeAccount.startingBalance + netPnl;
    
    const wins = accountTrades.filter((t) => t.result === 'Win').length;
    const winRate = accountTrades.length > 0 ? Math.round((wins / accountTrades.length) * 100) : 0;

    return { netPnl, currentBalance, winRate };
  }, [accountTrades, activeAccount]);

  // SECTION 2: R-Multiple Consistency Chart Data
  const chartData = useMemo(() => {
    // Sort oldest to newest
    const sorted = [...accountTrades].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    // Take last 25 trades
    const last25 = sorted.slice(-25);
    return last25.map((t, idx) => {
      const rVal = parseFloat(t.rMultiple) || 0;
      const signedR = t.result === 'Win' ? rVal : t.result === 'Loss' ? -rVal : 0;
      return {
        tradeIndex: idx + 1,
        rMultiple: parseFloat(signedR.toFixed(2)),
        pair: t.pair,
        result: t.result,
        date: t.date,
      };
    });
  }, [accountTrades]);

  // SECTION 3: Violations Log
  const violations = useMemo(() => {
    const list = accountTrades.filter(
      (t) => !t.entryRulesFollowed || !t.exitRulesFollowed || !t.riskRulesFollowed
    );
    // Sort newest first
    return [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [accountTrades]);

  // SECTION 4: Today's Snapshot (Anchor date: 2026-06-17)
  const todayStr = '2026-06-17';
  const todayStats = useMemo(() => {
    const todayTrades = accountTrades.filter((t) => t.date === todayStr);
    
    const tradeCount = todayTrades.length;
    const totalR = todayTrades.reduce((acc, t) => {
      // Risk is standard R-multiple units risked
      return acc + (parseFloat(t.rMultiple) || 0);
    }, 0);

    // Flag limits: more than 3 trades per day OR cumulative R risked > 3.0 R
    const isOverLimits = tradeCount > 3 || totalR > 3.0;

    return {
      tradeCount,
      totalR,
      isOverLimits,
    };
  }, [accountTrades]);

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#101010] border border-[#C9A84C]/25 rounded-lg p-2.5 text-[10px] shadow-2xl text-left">
          <p className="text-zinc-500 font-light uppercase tracking-wider">{data.date} (Trade #{data.tradeIndex})</p>
          <p className="text-zinc-300 mt-1 font-semibold">
            Pair: <span className="text-[#C9A84C]">{data.pair}</span>
          </p>
          <p className="text-zinc-300">
            Result: <span className={data.result === 'Win' ? 'text-emerald-400 font-medium' : data.result === 'Loss' ? 'text-red-400 font-medium' : 'text-zinc-500'}>{data.result}</span>
          </p>
          <p className="text-zinc-300">
            Performance: <span className={data.rMultiple >= 0 ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>{data.rMultiple >= 0 ? `+${data.rMultiple}` : data.rMultiple} R</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (!activeAccount) {
    return (
      <div className="glass-panel border-zinc-900 rounded-xl p-8 text-center max-w-lg mx-auto mt-12 space-y-4 select-none">
        <ShieldAlert className="h-10 w-10 text-[#C9A84C] mx-auto animate-pulse" />
        <h3 className="text-sm font-semibold text-zinc-300">No Account Selected</h3>
        <p className="text-xs text-zinc-500 leading-normal">
          Please select or create a trading account first in order to audit risk parameters.
        </p>
      </div>
    );
  }

  // Drawdown variables
  const startingBalance = activeAccount.startingBalance;
  const currentBalance = stats.currentBalance;
  const netPnl = stats.netPnl;
  const maxDrawdown = activeAccount.maxDrawdownLimit;
  const profitTarget = activeAccount.profitTarget;

  // Stated Risk Per Trade
  const statedRiskPercent = parseFloat(userProfile?.riskPerTrade || '1.0');

  // Drawdown buffer calculations
  const hasDrawdown = activeAccount.accountType === 'Prop Firm' && maxDrawdown;
  const floorBalance = hasDrawdown ? startingBalance - maxDrawdown : 0;
  const drawdownBuffer = hasDrawdown ? currentBalance - floorBalance : 0;
  const bufferPercent = hasDrawdown ? parseFloat(((drawdownBuffer / maxDrawdown) * 100).toFixed(1)) : 0;

  // Determine Drawdown floor color status
  const isViolated = hasDrawdown && currentBalance <= floorBalance;
  const isWarning = hasDrawdown && !isViolated && drawdownBuffer < startingBalance * 0.05;

  return (
    <div className="space-y-6 text-left select-none relative">
      {/* Title Header */}
      <div className="border-b border-zinc-900 pb-5">
        <h2 className="text-sm font-bold text-[#E8E8E8] tracking-widest uppercase flex items-center">
          <ShieldAlert className="h-4.5 w-4.5 text-[#C9A84C] mr-2" />
          Risk & Compliance Center
        </h2>
        <p className="text-[10px] text-zinc-500 mt-0.5">Audit rules execution, drawdown safety corridors, and trade sizing models</p>
      </div>

      {/* SECTION 1 — ACCOUNT RISK OVERVIEW */}
      <section className="glass-panel rounded-xl p-5 border-zinc-900">
        <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-2 mb-4">
          Section 1 — Account Corridor Overview
        </h3>

        {activeAccount.accountType === 'Prop Firm' ? (
          <div className="space-y-6">
            {/* Drawdown Buffer progress bar */}
            {maxDrawdown && (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-1">
                  <div>
                    <span className="text-xs font-semibold text-zinc-300">Max Drawdown Buffer Corridors</span>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Safety margin relative to your absolute floor limit of ${floorBalance.toLocaleString()}</p>
                  </div>
                  <span className="text-xs font-bold text-zinc-200 font-mono">
                    <AnimatedCounter value={drawdownBuffer} formatter={formatCurrency} /> of buffer remaining{' '}
                    <span className={isViolated ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-[#C9A84C]'}>
                      ({isViolated ? '0.0%' : `${bufferPercent}%`})
                    </span>
                  </span>
                </div>
                
                {/* Visual Bar */}
                <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-900">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isViolated
                        ? 'bg-red-500'
                        : isWarning
                          ? 'bg-gradient-to-r from-amber-500 to-amber-400 animate-pulse'
                          : 'bg-gradient-to-r from-[#C9A84C]/50 to-[#C9A84C]'
                    }`}
                    style={{ width: `${isViolated ? 0 : Math.min(100, bufferPercent)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[9px] text-zinc-600">
                  <span>Drawdown Floor: ${floorBalance.toLocaleString()}</span>
                  <span>Starting Balance: ${startingBalance.toLocaleString()}</span>
                  <span>Current: ${currentBalance.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Profit Target progress bar */}
            {profitTarget && (
              <div className="space-y-2 pt-2 border-t border-zinc-900/60">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-1">
                  <div>
                    <span className="text-xs font-semibold text-zinc-300 font-mono">Profit Target corridor</span>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Distance to challenge verification limit of ${profitTarget.toLocaleString()}</p>
                  </div>
                  <span className="text-xs font-semibold text-zinc-200">
                    <AnimatedCounter value={netPnl} formatter={formatCurrency} /> / ${profitTarget.toLocaleString()}{' '}
                    <span className="text-[#C9A84C] font-semibold">
                      ({profitTarget > 0 ? Math.max(0, parseFloat(((netPnl / profitTarget) * 100).toFixed(1))) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-900">
                  <div
                    className="h-full bg-gradient-to-r from-[#C9A84C]/60 to-[#C9A84C] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, profitTarget > 0 ? (netPnl / profitTarget) * 100 : 0))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Live or Demo Account Overview */
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#141414]/20 border border-zinc-900 rounded-xl p-4 text-left">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Stated Capital Baseline</span>
              <span className="text-sm font-bold text-zinc-400 block mt-1 font-mono">${startingBalance.toLocaleString()}</span>
            </div>
            <div className="bg-[#141414]/20 border border-zinc-900 rounded-xl p-4 text-left">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Real-Time Capital Value</span>
              <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">${currentBalance.toLocaleString()}</span>
            </div>
            <div className="bg-[#141414]/20 border border-zinc-900 rounded-xl p-4 text-left">
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Net Balance Delta</span>
              <span className={`text-sm font-bold block mt-1 font-mono ${netPnl >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                {netPnl >= 0 ? '+' : ''}${netPnl.toLocaleString()}{' '}
                <span className="text-[10px] font-normal font-sans ml-1">
                  (<AnimatedCounter value={startingBalance > 0 ? (netPnl / startingBalance) * 100 : 0} formatter={formatPercent} />)
                </span>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2 — RISK PER TRADE CONSISTENCY */}
      <section className="glass-panel rounded-xl p-5 border-zinc-900">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-900 pb-2 mb-4 gap-2">
          <div>
            <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest">
              Section 2 — Risk Consistency Profile
            </h3>
            <p className="text-[8px] text-zinc-500 mt-0.5">R-multiple distribution per execution vs stated strategy limits</p>
          </div>
          <div className="bg-amber-950/10 border border-amber-900/30 rounded px-2.5 py-1 text-[8px] text-amber-400 font-light max-w-xs text-left">
            Gap Note: Stated risk % is not logged in trade entries. R-multiple values are mapped below as risk size proxies.
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-xl bg-zinc-950/20 italic text-xs text-zinc-600">
            No logged trade values available to calculate distribution profile.
          </div>
        ) : (
          <div className="w-full h-64 mt-2 pr-2 animate-chart-draw" key={activeAccount.id}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <XAxis
                  dataKey="tradeIndex"
                  stroke="#222222"
                  tick={{ fill: '#555555', fontSize: 8 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#222222"
                  tick={{ fill: '#555555', fontSize: 8 }}
                  tickLine={false}
                  axisLine={false}
                  domain={['dataMin - 1', 'dataMax + 1']}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  y={statedRiskPercent}
                  stroke="#C9A84C"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  label={{
                    value: `Stated Model Limit (${statedRiskPercent}R)`,
                    fill: '#C9A84C',
                    fontSize: 8,
                    position: 'top',
                    style: { letterSpacing: '0.05em', fontWeight: 600 }
                  }}
                />
                <ReferenceLine y={0} stroke="#444444" strokeWidth={0.5} />
                <Bar dataKey="rMultiple" radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.rMultiple > statedRiskPercent
                          ? '#EF4444' // Red if exceeding risk
                          : entry.rMultiple >= 0
                            ? 'rgba(201, 168, 76, 0.45)' // Gold for wins
                            : 'rgba(239, 68, 68, 0.15)' // Faded red for losses
                      }
                      stroke={
                        entry.rMultiple > statedRiskPercent
                          ? '#EF4444'
                          : entry.rMultiple >= 0
                            ? '#C9A84C'
                            : 'rgba(239, 68, 68, 0.3)'
                      }
                      strokeWidth={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* SECTION 3 — RULE VIOLATION LOG */}
      <section className="glass-panel rounded-xl p-5 border-zinc-900">
        <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-2 mb-4">
          Section 3 — Compliance Rules Audits
        </h3>

        {violations.length === 0 ? (
          <div className="border border-dashed border-emerald-950/20 bg-emerald-950/5 rounded-xl p-6 text-center max-w-md mx-auto space-y-2 select-none flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Check className="h-4 w-4" />
            </div>
            <p className="text-xs font-semibold text-zinc-300">Clean Execution Ledger</p>
            <p className="text-[10px] text-zinc-500 leading-normal">
              No rule violations logged under this account. Strategy parameters have been strictly followed.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
            {violations.map((trade) => {
              const brokenRules = [];
              if (!trade.entryRulesFollowed) brokenRules.push({ name: 'Entry', reason: trade.entryRulesReason });
              if (!trade.exitRulesFollowed) brokenRules.push({ name: 'Exit', reason: trade.exitRulesReason });
              if (!trade.riskRulesFollowed) brokenRules.push({ name: 'Risk', reason: trade.riskRulesReason });

              return (
                <div
                  key={trade.id}
                  className="bg-[#141414]/30 hover:bg-[#141414]/60 border border-zinc-800/20 rounded-lg p-3.5 transition-all duration-300 text-left"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-[#0A0A0A] border border-zinc-800 text-[9px] font-bold text-zinc-300 font-mono">
                        {trade.pair}
                      </span>
                      <span className="text-[9px] text-zinc-600 font-light">{trade.date}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-semibold ${
                        trade.result === 'Win' ? 'text-emerald-400 bg-emerald-950/20' : 'text-red-400 bg-red-950/20'
                      }`}>
                        {trade.result}
                      </span>
                    </div>

                    {/* Breach tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {brokenRules.map((r) => (
                        <span
                          key={r.name}
                          className="px-2 py-0.5 rounded text-[8px] font-semibold bg-red-950/20 border border-red-500/10 text-red-400 uppercase tracking-wider"
                        >
                          {r.name} Breach
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Breach Reasons */}
                  <div className="mt-2.5 space-y-1.5 border-t border-zinc-900/60 pt-2 text-[10px] text-zinc-400 font-light">
                    {brokenRules.map(
                      (r) =>
                        r.reason && (
                          <p key={r.name} className="leading-relaxed">
                            <span className="text-zinc-500 font-semibold uppercase text-[8px] mr-1">[{r.name} Reason]:</span>
                            "{r.reason}"
                          </p>
                        )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 4 — TODAY'S RISK SNAPSHOT */}
      <section className="glass-panel rounded-xl p-5 border-zinc-900">
        <h3 className="text-[10px] font-bold text-[#C9A84C] uppercase tracking-widest border-b border-zinc-900 pb-2 mb-4">
          Section 4 — Today's Compliance Corridors
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
          {/* Card: Trades Logged */}
          <div className="bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 flex justify-between items-center text-left">
            <div>
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Today's Executions</span>
              <span className="text-base font-bold text-zinc-200 mt-1 block font-mono">
                <AnimatedCounter value={todayStats.tradeCount} formatter={formatInt} /> Logs
              </span>
            </div>
            <div className="text-zinc-700 text-xs">limit: 3</div>
          </div>

          {/* Card: R Risked */}
          <div className="bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 flex justify-between items-center text-left">
            <div>
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Today's Cumulative Risk</span>
              <span className="text-base font-bold text-zinc-200 mt-1 block font-mono">
                <AnimatedCounter value={todayStats.totalR} formatter={formatFloat} /> R
              </span>
            </div>
            <div className="text-zinc-700 text-xs">limit: 3.0 R</div>
          </div>

          {/* Card: Status Indicator */}
          <div className="bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 flex items-center justify-between text-left">
            <div>
              <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Daily Risk Limit Corridor</span>
              <span className={`text-xs font-bold mt-1.5 block uppercase tracking-wider ${
                todayStats.isOverLimits ? 'text-red-400 animate-pulse' : 'text-emerald-400'
              }`}>
                {todayStats.isOverLimits ? 'Exceeded Limit' : 'Safe Corridor'}
              </span>
            </div>
            <div>
              {todayStats.isOverLimits ? (
                <div className="w-8 h-8 rounded-full bg-red-950/30 border border-red-500/20 flex items-center justify-center text-red-400">
                  <AlertTriangle className="h-4 w-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-950/20 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                  <Check className="h-4 w-4" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
