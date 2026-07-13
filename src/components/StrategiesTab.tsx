import { useState, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import type { OnboardingData } from './OnboardingFlow';
import type { TradeRecord } from './mockTradesData';
import { LogStrategyPanel, type StrategyLog } from './LogStrategyPanel';
import { StrategyDetailPanel } from './StrategyDetailPanel';
import { supabase } from '../lib/supabaseClient';
import { AnimatedCounter } from './AnimatedCounter';

interface StrategiesTabProps {
  userProfile: OnboardingData | null;
  onUpdateProfile: (updatedFields: Partial<OnboardingData>) => void;
  trades: TradeRecord[];
  showToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export interface Strategy {
  id: string;
  name: string;
  sessions: string[];
  timeframes: string[];
  entryRules: string;
  exitRules: string;
  riskPerTrade: string;
  isOriginal?: boolean;
}

export const StrategiesTab = ({ userProfile, onUpdateProfile, trades, showToast }: StrategiesTabProps) => {
  const formatPercent = (val: number) => `${Math.round(val)}%`;
  const formatInt = (val: number) => String(Math.round(val));
  const formatFloat = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(2)}R`;

  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string | null>(null);
  
  const isActivatingRef = useRef(false);

  const [activeStrategyId, setActiveStrategyId] = useState<string>('smc');
  const [strategiesList, setStrategiesList] = useState<Strategy[]>([]);

  // Fetch strategies from Supabase
  useEffect(() => {
    fetchStrategies();
  }, []);

  const fetchStrategies = async () => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      // Get the active strategy ID from user's profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('active_strategy_id')
        .eq('id', user.id)
        .single();
      
      if (profileData?.active_strategy_id) {
        setActiveStrategyId(profileData.active_strategy_id);
      }

      const { data: strategiesData, error: strategiesError } = await supabase
        .from('strategies')
        .select('*')
        .order('created_at', { ascending: true });

      if (strategiesError) {
        console.error('Error fetching strategies:', strategiesError);
      } else if (strategiesData && strategiesData.length > 0) {
        const mapped: Strategy[] = strategiesData.map((s: any) => ({
          id: s.id,
          name: s.name,
          sessions: s.sessions,
          timeframes: s.timeframes,
          entryRules: s.entry_rules,
          exitRules: s.exit_rules,
          riskPerTrade: s.risk_per_trade,
          isOriginal: s.is_original
        }));
        setStrategiesList(mapped);
      } else {
        // Seed default 3 strategies in database for this user
        const defaultUserStrategy: Strategy = {
          id: 'smc',
          name: 'SMC',
          sessions: ['London', 'New York'],
          timeframes: ['M15', 'H1'],
          entryRules: '1. Price sweeps previous session high/low.\n2. M15 market structure shift.\n3. Fair Value Gap entry on pullback.',
          exitRules: '1. Take Profit at next key liquidity level.\n2. Stop Loss below swing low.',
          riskPerTrade: '1.0',
          isOriginal: true
        };

        const mock2: Strategy = {
          id: 'ny-reversal',
          name: 'NY Reversal Scalp',
          sessions: ['New York'],
          timeframes: ['M5', 'M15'],
          entryRules: '1. Price sweeps NY AM session high/low.\n2. M5 market structure shift on displacement.\n3. Retest of Fair Value Gap.',
          exitRules: '1. Target next opposing pool of liquidity.\n2. Stop Loss above/below the sweep swing.',
          riskPerTrade: '1.5'
        };

        const mock3: Strategy = {
          id: 'asian-range',
          name: 'Asian Range Fade',
          sessions: ['Asian'],
          timeframes: ['M15'],
          entryRules: '1. Wait for Asian session boundary sweep.\n2. Invalidation pattern on M15.\n3. Direct execution on boundary return.',
          exitRules: '1. Exit at range midpoint/equilibrium.\n2. Stop Loss outside range limits.',
          riskPerTrade: '0.5'
        };

        const list = [defaultUserStrategy, mock2, mock3];
        
        const dbList = list.map(s => ({
          id: s.id,
          user_id: user.id,
          name: s.name,
          sessions: s.sessions,
          timeframes: s.timeframes,
          entry_rules: s.entryRules,
          exit_rules: s.exitRules,
          risk_per_trade: s.riskPerTrade,
          is_original: s.isOriginal || false
        }));

        const { error: seedError } = await supabase.from('strategies').insert(dbList);
        if (seedError) {
          console.error('Error seeding strategies:', seedError);
        } else {
          setStrategiesList(list);
        }
      }
    } catch (err) {
      console.error('Catch fetching strategies:', err);
    }
  };

  // Sync the active strategy details with userProfile updates (e.g. from Settings tab)
  useEffect(() => {
    if (userProfile && !isActivatingRef.current) {
      updateActiveStrategyInDb();
    }
  }, [userProfile, activeStrategyId]);

  const updateActiveStrategyInDb = async () => {
    try {
      const activeStrat = strategiesList.find(s => s.id === activeStrategyId);
      if (!activeStrat || !userProfile) return;

      const hasChanges =
        activeStrat.name !== userProfile.strategyName ||
        JSON.stringify(activeStrat.sessions) !== JSON.stringify(userProfile.sessions) ||
        JSON.stringify(activeStrat.timeframes) !== JSON.stringify(userProfile.timeframes) ||
        activeStrat.entryRules !== userProfile.entryRules ||
        activeStrat.exitRules !== userProfile.exitRules ||
        activeStrat.riskPerTrade !== userProfile.riskPerTrade;

      if (!hasChanges) return;

      const { error } = await supabase
        .from('strategies')
        .update({
          name: userProfile.strategyName,
          sessions: userProfile.sessions,
          timeframes: userProfile.timeframes,
          entry_rules: userProfile.entryRules,
          exit_rules: userProfile.exitRules,
          risk_per_trade: userProfile.riskPerTrade
        })
        .eq('id', activeStrategyId);

      if (error) {
        console.error('Error updating strategy in database:', error);
        return;
      }

      setStrategiesList(prev =>
        prev.map(s => {
          if (s.id === activeStrategyId) {
            return {
              ...s,
              name: userProfile.strategyName || s.name,
              sessions: userProfile.sessions || s.sessions,
              timeframes: userProfile.timeframes || s.timeframes,
              entryRules: userProfile.entryRules || s.entryRules,
              exitRules: userProfile.exitRules || s.exitRules,
              riskPerTrade: userProfile.riskPerTrade || s.riskPerTrade
            };
          }
          return s;
        })
      );
    } catch (err) {
      console.error('Catch in updateActiveStrategyInDb:', err);
    }
  };

  const handleSaveStrategy = async (newStrategy: StrategyLog) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const stratId = `strat-${Date.now()}`;
    const strategy: Strategy = {
      id: stratId,
      name: newStrategy.name,
      sessions: newStrategy.sessions,
      timeframes: newStrategy.timeframes,
      entryRules: newStrategy.entryRules,
      exitRules: newStrategy.exitRules,
      riskPerTrade: newStrategy.riskPerTrade
    };

    const { error } = await supabase.from('strategies').insert({
      id: stratId,
      user_id: user.id,
      name: newStrategy.name,
      sessions: newStrategy.sessions,
      timeframes: newStrategy.timeframes,
      entry_rules: newStrategy.entryRules,
      exit_rules: newStrategy.exitRules,
      risk_per_trade: newStrategy.riskPerTrade,
      is_original: false
    });

    if (error) {
      console.error('Error saving strategy:', error);
      alert('Error saving strategy: ' + error.message);
      return;
    }

    setStrategiesList([...strategiesList, strategy]);
    if (showToast) {
      showToast('Strategy successfully created', 'success');
    }
  };

  const handleActivateStrategy = async (strategy: Strategy) => {
    isActivatingRef.current = true;
    setActiveStrategyId(strategy.id);

    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ active_strategy_id: strategy.id })
      .eq('id', user.id);

    if (profileError) {
      console.error('Error updating active strategy id:', profileError);
    }

    onUpdateProfile({
      strategyName: strategy.name,
      sessions: strategy.sessions,
      timeframes: strategy.timeframes,
      entryRules: strategy.entryRules,
      exitRules: strategy.exitRules,
      riskPerTrade: strategy.riskPerTrade
    });

    if (showToast) {
      showToast(`Activated strategy: ${strategy.name}`, 'info');
    }

    setTimeout(() => {
      isActivatingRef.current = false;
    }, 100);
  };

  // Helper to filter trades matching a strategy
  const getStrategyTrades = (strategyName: string) => {
    const nameLower = strategyName.toLowerCase();
    if (nameLower.includes('smc') || nameLower.includes('smart money') || nameLower.includes('breakout') || nameLower.includes('london')) {
      return trades.filter(t => t.session === 'London' || t.setupTag.toLowerCase().includes('sweep') || t.setupTag.toLowerCase().includes('breakout'));
    } else if (nameLower.includes('reversal') || nameLower.includes('scalp') || nameLower.includes('ny')) {
      return trades.filter(t => t.session === 'New York' && (t.setupTag.toLowerCase().includes('reversal') || t.setupTag.toLowerCase().includes('sweep')));
    } else if (nameLower.includes('asian') || nameLower.includes('fade') || nameLower.includes('range')) {
      return trades.filter(t => t.session === 'Asian' && (t.setupTag.toLowerCase().includes('reversal') || t.setupTag.toLowerCase().includes('continuation') || t.setupTag.toLowerCase().includes('sweep')));
    } else {
      // Fallback matching
      const matched = trades.filter(t =>
        t.setupTag.toLowerCase().includes(nameLower) ||
        t.session.toLowerCase().includes(nameLower)
      );
      return matched.length > 0 ? matched : trades.slice(0, 4);
    }
  };

  // Sparkline generator
  const getSparklineData = (strategyTrades: TradeRecord[]) => {
    const sorted = [...strategyTrades].reverse(); // oldest to newest
    let runningR = 0;
    const points = sorted.map((t, idx) => {
      const r = parseFloat(t.rMultiple) || 0;
      const change = t.result === 'Win' ? r : t.result === 'Loss' ? -r : 0;
      runningR += change;
      return { id: idx, r: parseFloat(runningR.toFixed(2)) };
    });
    return points.length > 0 ? points : [{ id: 0, r: 0 }, { id: 1, r: 0.5 }, { id: 2, r: 0 }];
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h1 className="text-sm font-bold text-[#E8E8E8] tracking-widest uppercase flex items-center">
            <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full mr-2" />
            Strategies
          </h1>
          <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-0.5">
            Manage and compare your trading systems
          </p>
        </div>

        <button
          onClick={() => setIsLogOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Strategy</span>
        </button>
      </div>

      {/* Grid of Strategy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 select-none">
        {strategiesList.map((strategy) => {
          const isActive = strategy.id === activeStrategyId;
          const strategyTrades = getStrategyTrades(strategy.name);
          
          // Stats calculations
          const totalStrategyTrades = strategyTrades.length;
          const wins = strategyTrades.filter(t => t.result === 'Win');
          const winRate = totalStrategyTrades > 0 ? Math.round((wins.length / totalStrategyTrades) * 100) : 0;
          
          const rMultiples = strategyTrades.map(t => {
            const r = parseFloat(t.rMultiple) || 0;
            return t.result === 'Win' ? r : t.result === 'Loss' ? -r : 0;
          });
          const avgR = totalStrategyTrades > 0 ? parseFloat((rMultiples.reduce((a, b) => a + b, 0) / totalStrategyTrades).toFixed(2)) : 0;

          const trendData = getSparklineData(strategyTrades);

          return (
            <div
              key={strategy.name}
              className={`glass-panel rounded-xl p-5 flex flex-col justify-between min-h-[260px] border transition-all duration-300 relative overflow-hidden group hover:border-[#C9A84C]/35 hover:shadow-lg hover:shadow-[#C9A84C]/5 ${
                isActive ? 'border-[#C9A84C]/40 bg-[#C9A84C]/2' : 'border-[#C9A84C]/10'
              }`}
            >
              <div>
                {/* Name & Active Badge */}
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm font-semibold text-[#E8E8E8] tracking-wide truncate max-w-[160px]">
                    {strategy.name}
                  </h3>
                  
                  {isActive ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[8px] font-bold bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 uppercase tracking-wider">
                      Active
                    </span>
                  ) : (
                    <button
                      onClick={() => handleActivateStrategy(strategy)}
                      className="text-[9px] font-bold text-[#C9A84C] hover:text-[#DFBE64] uppercase tracking-wider cursor-pointer focus:outline-none"
                    >
                      Activate
                    </button>
                  )}
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-900/40 my-3.5 text-left">
                  <div>
                    <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Win Rate</span>
                    <span className="text-xs font-semibold text-zinc-300 block mt-0.5">
                      <AnimatedCounter value={winRate} formatter={formatPercent} />
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Trades</span>
                    <span className="text-xs font-semibold text-zinc-300 block mt-0.5">
                      <AnimatedCounter value={totalStrategyTrades} formatter={formatInt} /> Logs
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-zinc-600 uppercase tracking-wider font-semibold">Avg R</span>
                    <span className={`text-xs font-semibold block mt-0.5 ${avgR >= 0 ? 'text-[#C9A84C]' : 'text-red-400'}`}>
                      <AnimatedCounter value={avgR} formatter={formatFloat} />
                    </span>
                  </div>
                </div>

                {/* Sessions display */}
                <div className="space-y-2.5 text-left mb-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {strategy.sessions.map(s => (
                      <span key={s} className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[8px] font-semibold text-zinc-400 uppercase tracking-wider">
                        {s}
                      </span>
                    ))}
                    {strategy.timeframes.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded bg-[#C9A84C]/5 border border-[#C9A84C]/15 text-[8px] font-semibold text-[#C9A84C]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sparkline chart */}
              <div className="h-10 w-full mt-1 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id={`grad-${strategy.name}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="#C9A84C" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="r"
                      stroke="#C9A84C"
                      strokeWidth={1.2}
                      fillOpacity={1}
                      fill={`url(#grad-${strategy.name})`}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* View details */}
              <div className="mt-4 pt-3 border-t border-zinc-900/50 flex justify-between items-center text-[10px]">
                <span className="text-zinc-600 font-mono text-[8px]">Risk limit: {strategy.riskPerTrade}%</span>
                <button
                  onClick={() => {
                    setSelectedStrategyId(strategy.id);
                    setIsDetailOpen(true);
                  }}
                  className="text-[#C9A84C] hover:text-[#DFBE64] font-semibold uppercase tracking-wider focus:outline-none cursor-pointer"
                >
                  View Details
                </button>
              </div>

              {/* Dynamic light border bar overlay */}
              <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          );
        })}
      </div>

      {/* Slide-out New Strategy panel */}
      <LogStrategyPanel
        isOpen={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        onSave={handleSaveStrategy}
      />

      {/* Slide-out Strategy Detail panel */}
      <StrategyDetailPanel
        strategy={strategiesList.find(s => s.id === selectedStrategyId) || null}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedStrategyId(null);
        }}
        strategyTrades={selectedStrategyId ? getStrategyTrades(strategiesList.find(s => s.id === selectedStrategyId)?.name || '') : []}
      />

    </div>
  );
};
