import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Activity,
  LogOut,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  LayoutDashboard,
  LineChart as ChartIcon,
  BookOpen,
  Compass,
  ShieldAlert,
  Sliders,
  Flame,
  Zap,
  Wallet,
  ChevronDown,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { OnboardingData } from './OnboardingFlow';
import { LogTradePanel, type TradeLog } from './LogTradePanel';
import { TradesTab } from './TradesTab';
import { TradeDetailPanel } from './TradeDetailPanel';
import { SettingsTab } from './SettingsTab';
import { StrategiesTab } from './StrategiesTab';
import { AccountsTab } from './AccountsTab';
import { RiskTab } from './RiskTab';
import { type TradeRecord } from './mockTradesData';
import { supabase } from '../lib/supabaseClient';
import { AnimatedCounter } from './AnimatedCounter';
import { ToastContainer, type Toast } from './ToastNotification';

export interface Account {
  id: string;
  user_id?: string;
  name: string;
  accountType: 'Prop Firm' | 'Live' | 'Demo';
  startingBalance: number;
  profitTarget?: number | null;
  maxDrawdownLimit?: number | null;
  isActive: boolean;
}

interface DashboardScreenProps {
  userProfile: OnboardingData | null;
  onUpdateProfile: (updatedData: Partial<OnboardingData>) => void;
  onDeleteAccount: () => void;
  onLogout: () => void;
}

// ----------------------------------------------------
// Real Data Generators & Helpers
// ----------------------------------------------------

// Equity Curve Real Data Generator
const getRealEquityCurve = (trades: TradeRecord[], timeframeDays: number, startingBalance: number) => {
  const baseBalance = startingBalance;
  if (trades.length === 0) {
    return [
      { date: 'Start', equity: baseBalance },
      { date: 'Now', equity: baseBalance }
    ];
  }

  // Sort trades oldest to newest (date ascending)
  const sortedTrades = [...trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let running = baseBalance;
  const allPoints = [{ date: 'Start', equity: baseBalance, timestamp: 0 }];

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

    allPoints.push({
      date: dateStr,
      equity: Math.round(running),
      timestamp: new Date(t.date).getTime()
    });
  });

  if (timeframeDays === 120) { // 'All'
    return allPoints.map(p => ({ date: p.date, equity: p.equity }));
  }

  // Filter based on cutoff from anchor date (2026-06-17)
  const anchorTime = new Date('2026-06-17').getTime();
  const cutoffTime = anchorTime - timeframeDays * 24 * 60 * 60 * 1000;

  // Calculate starting equity immediately before the cutoff
  let initialEquity = baseBalance;
  sortedTrades.forEach(t => {
    if (new Date(t.date).getTime() < cutoffTime) {
      const val = Number(t.pnl) || 0;
      initialEquity += t.result === 'Win' ? val : t.result === 'Loss' ? -val : 0;
    }
  });

  const resultPoints = [{ date: 'Start', equity: Math.round(initialEquity) }];

  allPoints.slice(1).forEach((pt) => {
    if (pt.timestamp >= cutoffTime) {
      resultPoints.push({ date: pt.date, equity: pt.equity });
    }
  });

  if (resultPoints.length === 1) {
    resultPoints.push({ date: 'Now', equity: Math.round(initialEquity) });
  }

  return resultPoints;
};

// Heatmap P&L Dynamic Data for June 2026 (Starts Monday, 30 days)
const generateHeatmapData = (trades: TradeRecord[]) => {
  const data = [];
  for (let day = 1; day <= 30; day++) {
    const dateStr = `2026-06-${day.toString().padStart(2, '0')}`;
    const dayTrades = trades.filter(t => t.date === dateStr);

    const idx = day - 1;
    const isWeekend = idx % 7 >= 5;

    if (dayTrades.length === 0) {
      data.push({
        day,
        pnl: isWeekend ? null : 0,
        trades: 0,
        wins: 0,
        losses: 0
      });
    } else {
      let netPnl = 0;
      let wins = 0;
      let losses = 0;

      dayTrades.forEach(t => {
        const val = Number(t.pnl) || 0;
        if (t.result === 'Win') {
          netPnl += val;
          wins++;
        } else if (t.result === 'Loss') {
          netPnl -= val;
          losses++;
        }
      });

      data.push({
        day,
        pnl: netPnl,
        trades: dayTrades.length,
        wins,
        losses
      });
    }
  }
  return data;
};

export const DashboardScreen = ({ userProfile, onUpdateProfile, onDeleteAccount, onLogout }: DashboardScreenProps) => {
  const [timeframe, setTimeframe] = useState<7 | 30 | 90 | 120>(30);
  const [selectedTrade, setSelectedTrade] = useState<TradeRecord | null>(null);
  const [isTradeDetailOpen, setIsTradeDetailOpen] = useState(false);

  const formatCurrency = (val: number) => `$${Math.round(val).toLocaleString()}`;
  const formatPercent = (val: number) => `${val.toFixed(1)}%`;
  const formatInt = (val: number) => String(Math.round(val));
  const formatSignedPercent = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trades' | 'strategies' | 'analytics' | 'journal' | 'settings' | 'accounts' | 'risk'>('dashboard');
  const [isLogTradeOpen, setIsLogTradeOpen] = useState(false);
  const [tradesList, setTradesList] = useState<TradeRecord[]>([]);
  const [_loading, setLoading] = useState(true);

  // Toasts state
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
  };
  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Accounts state
  const [accountsList, setAccountsList] = useState<Account[]>([]);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);

  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationsDropdownOpen, setIsNotificationsDropdownOpen] = useState(false);
  const [hasUnreadNotifs, setHasUnreadNotifs] = useState(true);

  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const notificationsDropdownRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
      if (
        notificationsDropdownRef.current &&
        !notificationsDropdownRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsDropdownOpen(false);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setIsAccountDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch logged trades and accounts from Supabase
  useEffect(() => {
    fetchAccounts();
    fetchTrades();
  }, []);

  const fetchAccounts = async () => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching accounts:', error);
      } else if (data) {
        const mapped: Account[] = data.map((acc: any) => ({
          id: acc.id,
          name: acc.name,
          accountType: acc.account_type,
          startingBalance: Number(acc.starting_balance),
          profitTarget: acc.profit_target ? Number(acc.profit_target) : null,
          maxDrawdownLimit: acc.max_drawdown_limit ? Number(acc.max_drawdown_limit) : null,
          isActive: acc.is_active
        }));
        setAccountsList(mapped);
        
        // Find the active account
        const active = mapped.find(a => a.isActive);
        if (active) {
          setActiveAccountId(active.id);
        } else if (mapped.length > 0) {
          setActiveAccountId(mapped[0].id);
        }
      }
    } catch (err) {
      console.error('Catch in fetchAccounts:', err);
    }
  };

  const handleSwitchAccount = async (accountId: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      // Update in DB
      await supabase
        .from('accounts')
        .update({ is_active: false })
        .eq('user_id', user.id);

      await supabase
        .from('accounts')
        .update({ is_active: true })
        .eq('id', accountId)
        .eq('user_id', user.id);

      // Update local state
      setAccountsList(prev => prev.map(acc => ({
        ...acc,
        isActive: acc.id === accountId
      })));
      setActiveAccountId(accountId);
    } catch (err) {
      console.error('Catch in handleSwitchAccount:', err);
    }
  };

  const fetchTrades = async () => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const { data: tradesData, error: tradesError } = await supabase
        .from('trades')
        .select('*')
        .order('created_at', { ascending: false });

      if (tradesError) {
        console.error('Error fetching trades:', tradesError);
      } else if (tradesData && tradesData.length > 0) {
        const mappedTrades: TradeRecord[] = tradesData.map((t: any) => ({
          id: t.id,
          pair: t.pair,
          dir: t.dir,
          entry: t.entry,
          exit: t.exit,
          lotSize: t.lot_size,
          stopLoss: t.stop_loss,
          takeProfit: t.take_profit,
          result: t.result,
          rMultiple: t.r_multiple,
          pnl: t.pnl,
          session: t.session,
          timeframe: t.timeframe,
          setupTag: t.setup_tag,
          entryRulesFollowed: t.entry_rules_followed,
          entryRulesReason: t.entry_rules_reason,
          exitRulesFollowed: t.exit_rules_followed,
          exitRulesReason: t.exit_rules_reason,
          riskRulesFollowed: t.risk_rules_followed,
          riskRulesReason: t.risk_rules_reason,
          preTradeNotes: t.pre_trade_notes,
          postTradeNotes: t.post_trade_notes,
          date: t.date,
          screenshotName: t.screenshot_name,
          accountId: t.account_id
        }));
        setTradesList(mappedTrades);
      } else {
        setTradesList([]);
      }
    } catch (err) {
      console.error('Catch fetching trades:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTrade = async (newTrade: TradeLog) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const tradeId = `TR-${100 + tradesList.length + 1}`;
    const todayStr = new Date().toISOString().split('T')[0];

    const dbRecord = {
      id: tradeId,
      user_id: user.id,
      pair: newTrade.pair,
      dir: newTrade.dir,
      entry: newTrade.entry,
      exit: newTrade.exit,
      lot_size: newTrade.lotSize,
      stop_loss: newTrade.stopLoss,
      take_profit: newTrade.takeProfit,
      result: newTrade.result,
      r_multiple: newTrade.rMultiple,
      pnl: newTrade.pnl,
      session: newTrade.session,
      timeframe: newTrade.timeframe,
      setup_tag: newTrade.setupTag,
      entry_rules_followed: newTrade.entryRulesFollowed,
      entry_rules_reason: newTrade.entryRulesReason || '',
      exit_rules_followed: newTrade.exitRulesFollowed,
      exit_rules_reason: newTrade.exitRulesReason || '',
      risk_rules_followed: newTrade.riskRulesFollowed,
      risk_rules_reason: newTrade.riskRulesReason || '',
      pre_trade_notes: newTrade.preTradeNotes,
      post_trade_notes: newTrade.postTradeNotes,
      date: todayStr,
      screenshot_name: newTrade.screenshotName || '',
      account_id: newTrade.accountId
    };

    const { error } = await supabase.from('trades').insert(dbRecord);

    if (error) {
      console.error('Error saving trade:', error);
      alert('Error saving trade: ' + error.message);
      return;
    }

    const newRecord: TradeRecord = {
      id: tradeId,
      ...newTrade,
      session: newTrade.session as 'Asian' | 'London' | 'New York' | 'Overlap',
      date: todayStr,
      accountId: newTrade.accountId
    };
    
    setTradesList([newRecord, ...tradesList]);
    setIsLogTradeOpen(false);
    showToast('Trade successfully logged to the database', 'success');
  };

  const handleDeleteTrade = async (tradeId: string) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const { error } = await supabase
        .from('trades')
        .delete()
        .eq('id', tradeId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error deleting trade:', error);
        alert('Error deleting trade: ' + error.message);
        return;
      }

      setTradesList(prev => prev.filter(t => t.id !== tradeId));
      showToast('Trade successfully deleted', 'success');
    } catch (err) {
      console.error('Catch deleting trade:', err);
    }
  };

  const handleDeleteAllTrades = async () => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const { error } = await supabase
        .from('trades')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('Error clearing trades:', error);
        alert('Error clearing trades: ' + error.message);
        return;
      }

      setTradesList([]);
      showToast('All trade history has been cleared', 'info');
    } catch (err) {
      console.error('Catch clearing trades:', err);
    }
  };

  // Find currently active account
  const activeAccount = useMemo(() => {
    return accountsList.find(a => a.id === activeAccountId) || null;
  }, [accountsList, activeAccountId]);

  // Filter trades by the active account
  const activeAccountTrades = useMemo(() => {
    return tradesList.filter(t => t.accountId === activeAccountId);
  }, [tradesList, activeAccountId]);

  const chartData = useMemo(() => {
    const startBal = activeAccount ? activeAccount.startingBalance : 10000;
    return getRealEquityCurve(activeAccountTrades, timeframe, startBal);
  }, [activeAccountTrades, timeframe, activeAccount]);

  const currentEquity = chartData.length > 0 ? chartData[chartData.length - 1].equity : (activeAccount ? activeAccount.startingBalance : 10000);
  const startEquity = chartData.length > 0 ? chartData[0].equity : (activeAccount ? activeAccount.startingBalance : 10000);
  const equityGrowth = startEquity > 0 ? ((currentEquity - startEquity) / startEquity) * 100 : 0;

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#101010] border border-[#C9A84C]/20 backdrop-blur-md rounded-xl p-3 shadow-2xl">
          <p className="text-[9px] text-zinc-500 uppercase tracking-widest">{payload[0].payload.date}</p>
          <p className="text-xs font-semibold text-[#E8E8E8] mt-1">
            Equity: <span className="text-[#C9A84C]">${payload[0].value.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const winRate = useMemo(() => {
    if (activeAccountTrades.length === 0) return 0;
    const wins = activeAccountTrades.filter(t => t.result === 'Win').length;
    return parseFloat(((wins / activeAccountTrades.length) * 100).toFixed(1));
  }, [activeAccountTrades]);

  const streak = useMemo(() => {
    if (activeAccountTrades.length === 0) return { count: 0, type: 'neutral' };
    const sorted = [...activeAccountTrades].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const firstResult = sorted[0].result;
    if (firstResult === 'Breakeven') return { count: 0, type: 'neutral' };
    
    let count = 0;
    for (const t of sorted) {
      if (t.result === firstResult) {
        count++;
      } else if (t.result === 'Breakeven') {
        break;
      } else {
        break;
      }
    }
    return { count, type: firstResult === 'Win' ? 'win' : 'loss' };
  }, [activeAccountTrades]);

  const complianceStats = useMemo(() => {
    if (activeAccountTrades.length === 0) {
      return { overall: 0, entry: 0, exit: 0, risk: 0 };
    }
    const total = activeAccountTrades.length;
    const entryFollowed = activeAccountTrades.filter(t => t.entryRulesFollowed).length;
    const exitFollowed = activeAccountTrades.filter(t => t.exitRulesFollowed).length;
    const riskFollowed = activeAccountTrades.filter(t => t.riskRulesFollowed).length;
    
    const entryPct = Math.round((entryFollowed / total) * 100);
    const exitPct = Math.round((exitFollowed / total) * 100);
    const riskPct = Math.round((riskFollowed / total) * 100);
    const overallPct = Math.round(((entryFollowed + exitFollowed + riskFollowed) / (3 * total)) * 100);
    
    return {
      overall: overallPct,
      entry: entryPct,
      exit: exitPct,
      risk: riskPct
    };
  }, [activeAccountTrades]);

  const heatmapData = useMemo(() => {
    return generateHeatmapData(activeAccountTrades);
  }, [activeAccountTrades]);

  const activeAccountPnl = useMemo(() => {
    return activeAccountTrades.reduce((acc, t) => {
      const pnlVal = Number(t.pnl) || 0;
      return t.result === 'Win' ? acc + pnlVal : t.result === 'Loss' ? acc - pnlVal : acc;
    }, 0);
  }, [activeAccountTrades]);

  // SVG circular ring properties
  const strokeDasharray = 289.02; // 2 * pi * r (r=46)
  const strokeDashoffset = strokeDasharray - (strokeDasharray * complianceStats.overall) / 100;

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex text-[#E8E8E8] font-sans relative overflow-x-hidden">
      
      {/* Background ambient lighting glows */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full bg-radial from-[#C9A84C]/2 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-radial from-[#C9A84C]/2 to-transparent blur-3xl pointer-events-none" />

      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="hidden md:flex flex-col items-center justify-between w-16 lg:w-20 border-r border-[#C9A84C]/5 bg-[#060606]/80 backdrop-blur-md py-8 z-20 shrink-0">
        
        {/* Logo Icon */}
        <div className="w-9 h-9 rounded-xl border border-[#C9A84C]/25 flex items-center justify-center bg-gradient-to-br from-[#C9A84C]/10 to-transparent">
          <span className="text-xs font-bold text-[#C9A84C] tracking-widest">T</span>
        </div>

        {/* Navigation Icons */}
        <nav className="flex flex-col space-y-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'dashboard'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Dashboard
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('trades')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'trades'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <Activity className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Trades
            </div>
          </button>

          <button
            onClick={() => { console.log('Navigate to Analytics'); }}
            className="relative group p-3 rounded-xl text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40 transition-all duration-300"
          >
            <ChartIcon className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Analytics
            </div>
          </button>

          <button
            onClick={() => { console.log('Navigate to Journal'); }}
            className="relative group p-3 rounded-xl text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40 transition-all duration-300"
          >
            <BookOpen className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Journal
            </div>
          </button>

          <button
            onClick={() => setActiveTab('strategies')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'strategies'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <Compass className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Strategies
            </div>
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'accounts'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <Wallet className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Accounts
            </div>
          </button>

          <button
            onClick={() => setActiveTab('risk')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'risk'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <ShieldAlert className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Risk
            </div>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`relative group p-3 rounded-xl transition-all duration-300 ${
              activeTab === 'settings'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20 shadow-md shadow-[#C9A84C]/5'
                : 'text-zinc-500 hover:text-[#E8E8E8] hover:bg-zinc-900/40'
            }`}
          >
            <Sliders className="h-5 w-5" />
            <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
              Settings
            </div>
          </button>
        </nav>

        {/* Logout Exit Action */}
        <button
          onClick={onLogout}
          className="relative group p-3 rounded-xl text-zinc-600 hover:text-red-400 hover:bg-red-950/20 transition-all duration-300 focus:outline-none"
        >
          <LogOut className="h-5 w-5" />
          <div className="absolute left-full ml-3.5 px-3 py-1 rounded-full bg-[#0C0C0C]/95 border border-[#C9A84C]/30 text-[#E8E8E8] text-[10px] font-medium tracking-wide whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl shadow-black/90">
            Exit Demo
          </div>
        </button>
      </aside>

      {/* ================= MAIN CONTENT CONTAINER ================= */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        
        {/* ================= TOP HEADER BAR ================= */}
        <header className="flex justify-between items-center h-16 px-6 border-b border-[#C9A84C]/5 bg-[#060606]/40 backdrop-blur-md z-20">
          
          {/* Greeting & Account Switcher */}
          <div className="flex items-center space-x-3">
            <div className="block md:hidden mr-2">
              <span className="text-xs font-bold text-[#C9A84C] tracking-widest border border-[#C9A84C]/30 px-2.5 py-1 rounded bg-[#C9A84C]/5">TJ</span>
            </div>
            <div>
              {activeTab === 'dashboard' ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
                    <h1 className="text-sm font-light text-zinc-400">
                      Welcome back,{' '}
                      <span className="font-medium text-[#E8E8E8]">
                        {userProfile?.fullName || 'Alexis Carter'}
                      </span>
                    </h1>
                    <span className="text-zinc-800 text-xs hidden sm:inline">|</span>
                    
                    {/* Account Switcher Dropdown */}
                    <div className="relative inline-block text-left" ref={accountDropdownRef}>
                      <button
                        onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                        className="flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors uppercase tracking-wider font-bold focus:outline-none cursor-pointer"
                      >
                        <span className="text-[#C9A84C] text-[10px] lowercase font-normal tracking-normal normal-case">account:</span>
                        <span>{activeAccount ? activeAccount.name : 'Loading...'}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-[#C9A84C]" />
                      </button>

                      {isAccountDropdownOpen && (
                        <div className="absolute left-0 mt-1.5 w-52 glass-panel border border-[#C9A84C]/25 rounded-xl p-2.5 shadow-2xl z-50 animate-dropdown text-left bg-[#080808]">
                          <div className="px-2 py-1 text-[8px] font-bold text-zinc-500 uppercase tracking-wider">
                            Switch Active Account
                          </div>
                          <div className="my-1.5 h-[1px] bg-zinc-900" />
                          <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin">
                            {accountsList.map((acc) => (
                              <button
                                key={acc.id}
                                onClick={() => {
                                  handleSwitchAccount(acc.id);
                                  setIsAccountDropdownOpen(false);
                                }}
                                className={`flex items-center justify-between w-full px-3 py-2 text-left rounded-lg text-xs transition-all cursor-pointer focus:outline-none ${
                                  acc.id === activeAccountId
                                    ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/15 font-semibold'
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent'
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-medium text-[#E8E8E8]">{acc.name}</span>
                                  <span className="text-[8px] text-[#C9A84C]/75 uppercase tracking-wide mt-0.5 font-light">{acc.accountType}</span>
                                </div>
                                {acc.id === activeAccountId && (
                                  <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-[9px] text-[#C9A84C] uppercase tracking-widest font-semibold mt-0.5">
                    Model: {userProfile?.strategyName || 'London Breakout'}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
                    <h1 className="text-sm font-bold text-[#E8E8E8] tracking-widest uppercase flex items-center">
                      <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full mr-2" />
                      {activeTab === 'trades'
                        ? 'Trade Log'
                        : activeTab === 'strategies'
                          ? 'Strategies'
                          : activeTab === 'accounts'
                            ? 'Accounts'
                            : activeTab === 'settings'
                              ? 'Settings'
                              : activeTab === 'risk'
                                ? 'Risk Center'
                                : 'Portal'}
                    </h1>
                    <span className="text-zinc-800 text-xs hidden sm:inline">|</span>
                    
                    {/* Account Switcher Dropdown (outside Dashboard page) */}
                    <div className="relative inline-block text-left" ref={accountDropdownRef}>
                      <button
                        onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                        className="flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors uppercase tracking-wider font-bold focus:outline-none cursor-pointer"
                      >
                        <span className="text-[#C9A84C] text-[10px] lowercase font-normal tracking-normal normal-case">account:</span>
                        <span>{activeAccount ? activeAccount.name : 'Loading...'}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-[#C9A84C]" />
                      </button>

                      {isAccountDropdownOpen && (
                        <div className="absolute left-0 mt-1.5 w-52 glass-panel border border-[#C9A84C]/25 rounded-xl p-2.5 shadow-2xl z-50 animate-dropdown text-left bg-[#080808]">
                          <div className="px-2 py-1 text-[8px] font-bold text-zinc-500 uppercase tracking-wider">
                            Switch Active Account
                          </div>
                          <div className="my-1.5 h-[1px] bg-zinc-900" />
                          <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin">
                            {accountsList.map((acc) => (
                              <button
                                key={acc.id}
                                onClick={() => {
                                  handleSwitchAccount(acc.id);
                                  setIsAccountDropdownOpen(false);
                                }}
                                className={`flex items-center justify-between w-full px-3 py-2 text-left rounded-lg text-xs transition-all cursor-pointer focus:outline-none ${
                                  acc.id === activeAccountId
                                    ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/15 font-semibold'
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40'
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-medium text-[#E8E8E8]">{acc.name}</span>
                                  <span className="text-[8px] text-[#C9A84C]/75 uppercase tracking-wide mt-0.5 font-light">{acc.accountType}</span>
                                </div>
                                {acc.id === activeAccountId && (
                                  <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-0.5">
                    {activeTab === 'trades'
                      ? 'Audited Performance Records'
                      : activeTab === 'strategies'
                        ? 'Manage & Optimize Strategies'
                        : activeTab === 'accounts'
                          ? 'Trading Capital Accounts'
                          : activeTab === 'settings'
                            ? 'Configure System Profiles'
                            : activeTab === 'risk'
                              ? 'Compliance & Risk Auditing'
                              : 'Audited Performance Records'}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-4">
            {/* Log Trade CTA */}
            <button
              onClick={() => setIsLogTradeOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer"
            >
              Log Trade
            </button>

            {/* Notifications Bell */}
            <div className="relative" ref={notificationsDropdownRef}>
              <button
                onClick={() => {
                  setIsNotificationsDropdownOpen(!isNotificationsDropdownOpen);
                  setHasUnreadNotifs(false);
                }}
                className="p-2 text-zinc-400 hover:text-[#C9A84C] transition-colors relative cursor-pointer focus:outline-none"
              >
                <Bell className="h-4.5 w-4.5" />
                {hasUnreadNotifs && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-pulse-gold" />
                )}
              </button>

              {isNotificationsDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-72 glass-panel border border-[#C9A84C]/25 rounded-xl p-4 shadow-2xl z-50 animate-dropdown text-left">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Alerts Feed</span>
                    <span className="text-[8px] text-[#C9A84C] font-semibold uppercase tracking-wider">System Live</span>
                  </div>

                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-0.5">
                    {/* Item 1: Friday Drawdown */}
                    <div className="flex items-start space-x-2.5 p-2 rounded-lg bg-[#141414]/30 border border-zinc-900/10 hover:border-zinc-800 transition-colors">
                      <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-zinc-300 font-medium leading-tight">Friday Session Drawdown Notice</p>
                        <p className="text-[8px] text-zinc-500 font-light mt-0.5">2 hours ago</p>
                      </div>
                    </div>

                    {/* Item 2: Trade Logged */}
                    <div className="flex items-start space-x-2.5 p-2 rounded-lg bg-[#141414]/30 border border-zinc-900/10 hover:border-zinc-800 transition-colors">
                      <ArrowUpRight className="h-4 w-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-zinc-300 font-medium leading-tight">Trade Logged: XAU/USD +$1,860</p>
                        <p className="text-[8px] text-zinc-500 font-light mt-0.5">10 mins ago</p>
                      </div>
                    </div>

                    {/* Item 3: Weekly Report */}
                    <div className="flex items-start space-x-2.5 p-2 rounded-lg bg-[#141414]/30 border border-zinc-900/10 hover:border-zinc-800 transition-colors">
                      <BookOpen className="h-4 w-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-zinc-300 font-medium leading-tight">Weekly Report Ready</p>
                        <p className="text-[8px] text-zinc-500 font-light mt-0.5">1 day ago</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-2 border-t border-zinc-900 flex justify-center">
                    <button className="text-[9px] font-bold text-[#C9A84C] hover:text-[#DFBE64] hover:underline transition-colors uppercase tracking-wider cursor-pointer focus:outline-none">
                      View All
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar circle */}
            <div className="relative" ref={profileDropdownRef}>
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-2 cursor-pointer focus:outline-none"
              >
                {userProfile?.avatar ? (
                  <img
                    src={userProfile.avatar}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover border border-[#C9A84C]/35 hover:border-[#C9A84C] transition-colors"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full border border-[#C9A84C]/35 bg-[#C9A84C]/10 flex items-center justify-center text-[10px] font-bold text-[#C9A84C] hover:border-[#C9A84C] hover:bg-[#C9A84C]/15 transition-all">
                    {(userProfile?.fullName || 'AC').split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                )}
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-56 glass-panel border border-[#C9A84C]/25 rounded-xl p-4 shadow-2xl z-50 animate-dropdown text-left">
                  <div className="space-y-0.5 select-none">
                    <p className="text-xs font-semibold text-zinc-200 truncate">{userProfile?.fullName || 'Alexis Carter'}</p>
                    <p className="text-[9px] text-zinc-500 truncate">{localStorage.getItem('tradex_email') || 'alexis.carter@tradex.io'}</p>
                  </div>

                  <div className="my-3 h-[1px] bg-zinc-900" />

                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setActiveTab('settings');
                        setIsProfileDropdownOpen(false);
                      }}
                      className="flex items-center space-x-2.5 w-full px-2.5 py-2 text-left rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 transition-all cursor-pointer focus:outline-none"
                    >
                      <Sliders className="h-3.5 w-3.5 text-[#C9A84C]" />
                      <span>Settings</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        onLogout();
                      }}
                      className="flex items-center space-x-2.5 w-full px-2.5 py-2 text-left rounded-lg text-xs text-red-400/80 hover:text-red-400 hover:bg-red-950/20 transition-all cursor-pointer focus:outline-none"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ================= SCROLLABLE CONTAINER ================= */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 select-none max-w-[1280px] mx-auto w-full">
          <div key={activeTab} className="animate-tab-switch space-y-6">
            {activeTab === 'dashboard' ? (
            <>
              {/* Alert banner if starting balance is not set */}
              {(userProfile?.startingBalance === undefined || userProfile?.startingBalance === null) && (
                <div className="glass-panel border-amber-500/20 bg-amber-500/5 rounded-xl p-4 flex items-center justify-between gap-4 animate-pulse">
                  <div className="flex items-center space-x-3">
                    <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Starting Account Balance Not Set</p>
                      <p className="text-[10px] text-zinc-400 font-light mt-0.5">
                        Your account equity is currently using a default placeholder of $10,000. Please update your starting balance in Settings to see accurate metrics.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="px-3.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 hover:text-amber-300 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer whitespace-nowrap"
                  >
                    Go to Settings
                  </button>
                </div>
              )}

              {/* Prop Firm Account Target Progress Indicator */}
              {activeAccount?.accountType === 'Prop Firm' && activeAccount.profitTarget && (
                <div className="glass-panel rounded-xl p-5 border-[#C9A84C]/20 bg-[#C9A84C]/2 relative overflow-hidden group text-left">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3">
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-300 tracking-wider uppercase flex items-center">
                        <Flame className="h-4 w-4 text-[#C9A84C] mr-1.5 animate-pulse shrink-0" />
                        Prop Firm Challenge Targets
                      </h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Track your challenge profit target and drawdown floor limit</p>
                    </div>
                    <div className="text-right mt-2 sm:mt-0">
                      <span className="text-[10px] text-zinc-400 font-medium tracking-wide uppercase">Challenge Status: </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${
                        activeAccountPnl >= activeAccount.profitTarget ? 'text-[#C9A84C]' : 'text-zinc-300'
                      }`}>
                        {activeAccountPnl >= activeAccount.profitTarget ? 'Target Achieved' : 'In Progress'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    {/* Profit Target Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <span className="text-zinc-500 font-light">Profit Target Progress</span>
                        <span className="font-semibold text-zinc-200">
                          <AnimatedCounter value={activeAccountPnl} formatter={formatCurrency} /> of ${activeAccount.profitTarget.toLocaleString()}{' '}
                          <span className="text-[#C9A84C] font-semibold">
                            (<AnimatedCounter value={activeAccount.profitTarget > 0 ? Math.max(0, parseFloat(((activeAccountPnl / activeAccount.profitTarget) * 100).toFixed(1))) : 0} formatter={formatPercent} />)
                          </span>
                        </span>
                      </div>
                      <div className="w-full h-[3px] bg-zinc-800/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#C9A84C]/60 to-[#C9A84C] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, activeAccount.profitTarget > 0 ? (activeAccountPnl / activeAccount.profitTarget) * 100 : 0))}%` }}
                        />
                      </div>
                    </div>

                    {/* Max Drawdown Limit Indicator */}
                    {activeAccount.maxDrawdownLimit && (() => {
                      const floorBalance = activeAccount.startingBalance - activeAccount.maxDrawdownLimit;
                      const isViolated = currentEquity <= floorBalance;
                      const isWarning = !isViolated && (currentEquity - floorBalance) < activeAccount.startingBalance * 0.05;
                      return (
                        <div className="flex justify-between items-center bg-[#141414]/30 border border-zinc-900 rounded-lg p-3">
                          <div>
                            <span className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Drawdown Floor Limit</span>
                            <span className="text-[10px] text-zinc-400 mt-0.5 block font-mono">
                              <AnimatedCounter value={currentEquity} formatter={formatCurrency} /> / ${floorBalance.toLocaleString()} floor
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
                </div>
              )}
              {/* ================= SECTION 1: KEY STATS ROW ================= */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* Stat 1: Account Equity */}
                <div className="glass-panel rounded-xl p-5 transition-all duration-300 relative overflow-hidden group">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-zinc-500 tracking-wider uppercase font-medium">Account Equity</span>
                    {tradesList.length > 0 && (
                      <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        equityGrowth >= 0 ? 'text-[#C9A84C] bg-[#C9A84C]/10' : 'text-red-400 bg-red-950/20'
                      }`}>
                        {equityGrowth >= 0 ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                        <AnimatedCounter value={equityGrowth} formatter={formatSignedPercent} />
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-light text-[#E8E8E8] tracking-wide mt-2">
                    <AnimatedCounter value={currentEquity} formatter={formatCurrency} />
                  </p>
                  <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Stat 2: Win Rate */}
                <div className="glass-panel rounded-xl p-5 transition-all duration-300 relative overflow-hidden group">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-zinc-500 tracking-wider uppercase font-medium">Win Rate</span>
                    <span className="text-[9px] text-zinc-500 font-light">All-time</span>
                  </div>
                  <p className="text-2xl font-light text-[#E8E8E8] tracking-wide mt-2">
                    <AnimatedCounter value={winRate} formatter={formatPercent} />
                  </p>
                  <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Stat 3: Total Trades */}
                <div className="glass-panel rounded-xl p-5 transition-all duration-300 relative overflow-hidden group">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-zinc-500 tracking-wider uppercase font-medium">Total Trades</span>
                    <span className="text-[9px] text-zinc-500 font-light">Total Audited</span>
                  </div>
                  <p className="text-2xl font-light text-[#E8E8E8] tracking-wide mt-2">
                    <AnimatedCounter value={tradesList.length} formatter={formatInt} /> {tradesList.length === 1 ? 'Log' : 'Logs'}
                  </p>
                  <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Stat 4: Current Streak */}
                <div className="glass-panel rounded-xl p-5 transition-all duration-300 relative overflow-hidden group">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-zinc-500 tracking-wider uppercase font-medium">Current Streak</span>
                    {streak.count > 0 && (
                      <Flame 
                        className="h-4 w-4 animate-pulse-gold" 
                        style={{ color: streak.type === 'win' ? '#C9A84C' : '#f87171' }} 
                      />
                    )}
                  </div>
                  <p className="text-2xl font-light text-[#E8E8E8] tracking-wide mt-2 flex items-center">
                    {streak.count > 0 ? (
                      <>
                        <AnimatedCounter value={streak.count} formatter={formatInt} />
                        <span className="ml-1.5">{streak.type === 'win' ? 'Win' : 'Loss'} Streak</span>
                      </>
                    ) : 'No Streak'}
                  </p>
                  <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

              </section>

              {/* ================= SECTION 2: EQUITY CURVE ================= */}
              <section className="glass-panel rounded-xl p-5 md:p-6 transition-all duration-300">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase">Performance Curve</h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Trader equity growth over active cycles</p>
                  </div>

                  {/* Toggle Buttons */}
                  <div className="flex bg-[#141414] border border-zinc-800 rounded-lg p-0.5">
                    {([7, 30, 90, 120] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTimeframe(t)}
                        className={`px-3 py-1 rounded-md text-[10px] tracking-wide transition-all ${
                          timeframe === t
                            ? 'bg-[#C9A84C] text-[#1E1A0E] font-medium'
                            : 'text-zinc-400 hover:text-[#E8E8E8]'
                        }`}
                      >
                        {t === 120 ? 'All' : `${t}D`}
                      </button>
                    ))}
                  </div>
                </div>

                {tradesList.length === 0 ? (
                  <div className="w-full h-[320px] flex flex-col items-center justify-center border border-dashed border-zinc-800/60 rounded-xl bg-zinc-950/20 select-none">
                    <ChartIcon className="h-10 w-10 text-zinc-600 mb-3 animate-pulse" />
                    <p className="text-xs font-semibold text-zinc-400">No equity curve data available</p>
                    <p className="text-[10px] text-zinc-600 mt-1">Log your first trade to see your equity curve progression</p>
                  </div>
                ) : (
                  /* Recharts Area Chart */
                  <div key={`${activeAccountId}-${timeframe}`} className="w-full h-[320px] pr-2 md:pr-4 animate-chart-draw">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="equityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#8A6E2D" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="date"
                          stroke="#333333"
                          tick={{ fill: '#888888', fontSize: 9, fontFamily: 'Inter' }}
                          axisLine={false}
                          tickLine={false}
                          dy={10}
                        />
                        <YAxis
                          stroke="#333333"
                          tick={{ fill: '#888888', fontSize: 9, fontFamily: 'Inter' }}
                          domain={['dataMin - 500', 'dataMax + 500']}
                          axisLine={false}
                          tickLine={false}
                          dx={-5}
                          tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="equity"
                          stroke="#C9A84C"
                          strokeWidth={1.5}
                          fillOpacity={1}
                          fill="url(#equityGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              {/* ================= SECTION 3: TWO COLUMN ROW ================= */}
              <section className="grid grid-cols-1 lg:grid-cols-10 gap-6">
                
                {/* Left Column (60%): Recent Trades */}
                <div className="lg:col-span-6 glass-panel rounded-xl p-5 flex flex-col justify-between min-h-[350px]">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase">Recent Trades</h3>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Audited log entries</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('trades')}
                      className="text-[10px] text-[#C9A84C] hover:text-[#DFBE64] transition-colors tracking-wide focus:outline-none cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  {/* Trade Rows */}
                  <div className="space-y-3 flex-1 flex flex-col justify-center">
                    {tradesList.length === 0 ? (
                      <div className="text-center py-12 select-none">
                        <p className="text-xs text-zinc-500 font-light">No trades logged yet</p>
                        <button
                          type="button"
                          onClick={() => setIsLogTradeOpen(true)}
                          className="text-[10px] text-[#C9A84C] font-semibold uppercase tracking-wider mt-2.5 hover:underline focus:outline-none cursor-pointer"
                        >
                          Click here to Log a Trade
                        </button>
                      </div>
                    ) : (
                      tradesList.slice(0, 5).map((trade, i) => (
                        <div
                          key={i}
                          className="dashboard-trade-row flex justify-between items-center bg-[#141414]/30 hover:bg-[#141414]/60 border border-zinc-800/20 rounded-lg p-3 transition-all duration-300"
                        >
                          {/* Pair, Direction & Time */}
                          <div className="flex items-center space-x-3">
                            <span className="px-2.5 py-1 rounded bg-[#0A0A0A] border border-zinc-800 text-[10px] font-semibold text-zinc-300">
                              {trade.pair}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[8px] tracking-wider uppercase font-semibold ${
                              trade.dir === 'BUY' ? 'text-emerald-400 bg-emerald-950/20 animate-none' : 'text-red-400 bg-red-950/20 animate-none'
                            }`}>
                              {trade.dir}
                            </span>
                            <span className="text-[9px] text-zinc-500 font-light hidden sm:inline">
                              {trade.date === '2026-06-17' ? 'Today' : trade.date}
                            </span>
                          </div>

                          {/* Price parameters & Result */}
                          <div className="flex items-center space-x-6">
                            <div className="text-right hidden sm:block">
                              <p className="text-[10px] text-zinc-500 font-light">Price range</p>
                              <p className="text-[9px] text-zinc-400 font-light mt-0.5">{trade.entry} → {trade.exit}</p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-flex items-center text-xs font-medium ${
                                trade.result === 'Win' ? 'text-[#C9A84C]' : 'text-red-400'
                              }`}>
                                {trade.result === 'Breakeven' ? '0.0 R' : trade.result === 'Win' ? `+${trade.rMultiple} R` : `-${trade.rMultiple} R`}
                                {trade.result === 'Win' ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : trade.result === 'Loss' ? <ArrowDownRight className="h-3 w-3 mr-0.5" /> : null}
                              </span>
                              <p className="text-[8px] text-zinc-500 font-light mt-0.5">Compliant</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Right Column (40%): Rule Compliance */}
                <div className="lg:col-span-4 glass-panel rounded-xl p-5 flex flex-col justify-between min-h-[350px]">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase">Rule Compliance</h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Execution audit metrics</p>
                  </div>

                  {/* Progress Ring */}
                  <div className="flex justify-center items-center my-4 relative">
                    <svg className="w-28 h-28 transform -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r="46"
                        className="stroke-zinc-800/60"
                        strokeWidth="6.5"
                        fill="transparent"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="46"
                        className="stroke-[#C9A84C]"
                        strokeWidth="6.5"
                        fill="transparent"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                      />
                    </svg>
                    {/* Center text */}
                    <div className="absolute text-center">
                      <span className="text-xl font-light text-[#E8E8E8] tracking-wide">{complianceStats.overall}%</span>
                      <span className="block text-[8px] text-zinc-500 uppercase tracking-widest mt-0.5">Adherent</span>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="bg-[#141414]/30 border border-zinc-800/20 rounded-xl p-3.5 space-y-2.5">
                    {/* Entry Rules */}
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 font-light">Entry Parameters followed</span>
                      <span className="text-[#C9A84C] font-medium">{complianceStats.entry}%</span>
                    </div>
                    {/* Exit Rules */}
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 font-light">Exit Parameters followed</span>
                      <span className="text-[#C9A84C] font-medium">{complianceStats.exit}%</span>
                    </div>
                    {/* Risk Parameters */}
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500 font-light">Risk Guidelines respected</span>
                      <span className="text-[#C9A84C] font-medium">{complianceStats.risk}%</span>
                    </div>
                  </div>
                </div>

              </section>

              {/* ================= SECTION 4: BOTTOM ROW ================= */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Left: Calendar Heatmap */}
                <div className="glass-panel rounded-xl p-5 flex flex-col justify-between min-h-[360px]">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase">P&L Calendar</h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">June 2026 daily index</p>
                  </div>

                  {/* Heatmap Grid */}
                  <div className="my-4">
                    {/* Week headers */}
                    <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[9px] text-zinc-500 uppercase tracking-wider">
                      <div>Mon</div>
                      <div>Tue</div>
                      <div>Wed</div>
                      <div>Thu</div>
                      <div>Fri</div>
                      <div>Sat</div>
                      <div>Sun</div>
                    </div>
                    
                    {/* Days */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {heatmapData.map((dayData, idx) => {
                        const { day, pnl, trades, wins, losses } = dayData;
                        
                        const isWeekend = pnl === null && idx % 7 >= 5;
                        const hasNoTrades = trades === 0 || pnl === null;
                        
                        let colorClass = 'bg-zinc-900/60 border border-zinc-800/20'; // Default no trades
                        let tooltipText = `June ${day}: No trades`;

                        if (isWeekend) {
                          colorClass = 'bg-zinc-950/10 border border-transparent'; // Weekend subtle shade
                          tooltipText = `June ${day}: Weekend`;
                        } else if (pnl !== null) {
                          if (trades === 0) {
                            colorClass = 'bg-zinc-900/60 border border-zinc-800/20'; // Neutral gray
                            tooltipText = `June ${day}: No trades`;
                          } else if (pnl > 500) {
                            colorClass = 'bg-[#C9A84C] border border-[#C9A84C]/20'; // Large win
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          } else if (pnl > 100) {
                            colorClass = 'bg-[#C9A84C]/60 border border-[#C9A84C]/15'; // Medium win
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          } else if (pnl > 0) {
                            colorClass = 'bg-[#C9A84C]/25 border border-[#C9A84C]/10'; // Small win
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          } else if (pnl < -200) {
                            colorClass = 'bg-red-950/40 border border-red-900/30'; // Large loss
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          } else if (pnl < 0) {
                            colorClass = 'bg-red-950/20 border border-red-950/15'; // Small loss
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          } else {
                            colorClass = 'bg-zinc-800/60 border border-zinc-700/20'; // Break-even
                            tooltipText = `${trades} trades — ${wins}W ${losses}L`;
                          }
                        }

                        const isBigWin = pnl !== null && trades > 0 && pnl > 500;

                        return (
                          <div
                            key={idx}
                            className={`h-13 sm:h-15 rounded flex flex-col justify-between p-1 select-none relative group transition-all duration-300 ${colorClass}`}
                          >
                            {/* Day Number */}
                            <span className={`text-[8px] font-medium block leading-none ${
                              isBigWin ? 'text-[#1E1A0E]/70' : 'text-zinc-500'
                            }`}>
                              {day}
                            </span>
                            
                            {/* P&L Figure */}
                            {!hasNoTrades && pnl !== null ? (
                              <span className={`text-[9px] sm:text-[10px] font-bold block text-center leading-none pb-0.5 ${
                                isBigWin 
                                  ? 'text-[#1E1A0E]' 
                                  : pnl > 0 
                                    ? 'text-[#C9A84C]' 
                                    : pnl < 0 
                                      ? 'text-red-400/80' 
                                      : 'text-zinc-500'
                              }`}>
                                {pnl > 0 ? `+$${pnl}` : pnl < 0 ? `-$${Math.abs(pnl)}` : `$0`}
                              </span>
                            ) : (
                              // Empty spacer to maintain flex spacing
                              <span className="h-2.5 block" />
                            )}

                            {/* Custom Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 z-30 flex flex-col items-center">
                              <div className="bg-[#121212] border border-[#C9A84C]/30 backdrop-blur-md text-[#E8E8E8] text-[9px] px-2.5 py-1 rounded shadow-xl whitespace-nowrap tracking-wide font-medium">
                                {tooltipText}
                              </div>
                              <div className="w-1.5 h-1.5 bg-[#121212] border-r border-b border-[#C9A84C]/30 transform rotate-45 -mt-[4px]" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center items-center space-x-4 text-[8px] text-zinc-500 tracking-wider uppercase">
                    <div className="flex items-center space-x-1">
                      <div className="w-2.5 h-2.5 bg-[#C9A84C] rounded-sm" />
                      <span>Big Win</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2.5 h-2.5 bg-[#C9A84C]/25 rounded-sm" />
                      <span>Win</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2.5 h-2.5 bg-zinc-900 border border-zinc-800 rounded-sm" />
                      <span>Neutral</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2.5 h-2.5 bg-red-900/20 border border-red-900/30 rounded-sm" />
                      <span>Loss</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2.5 h-2.5 bg-red-900/40 border border-red-800/40 rounded-sm" />
                      <span>Big Loss</span>
                    </div>
                  </div>
                </div>

                {/* Right: AI Insight Preview */}
                <div className="glass-panel rounded-xl p-5 flex flex-col justify-between min-h-[360px] relative overflow-hidden group">
                  {/* Background gradient lines */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(201,168,76,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(201,168,76,0.01)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

                  <div className="space-y-2.5 z-10">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-xs font-semibold text-zinc-400 tracking-widest uppercase">Intelligence Engine</h3>
                        {/* Pulse dot */}
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[8px] font-medium bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20">
                          <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-ping mr-1.5" />
                          AI Active
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500">Execution habit feedback</p>
                    </div>

                    {/* Insight Text */}
                    {tradesList.length === 0 ? (
                      <div className="bg-[#141414]/40 border border-zinc-800/20 rounded-xl p-5 space-y-4">
                        <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-600 w-fit">
                          <Zap className="h-5 w-5" />
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#E8E8E8]">Awaiting Trade Data</p>
                          <p className="text-xs text-zinc-500 font-light leading-relaxed">
                            The Intelligence Engine requires logged trades to scan for behavioral biases and compliance patterns. Start logging your trades to unlock automated insights.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#141414]/40 border border-zinc-800/20 rounded-xl p-5 space-y-4">
                        <div className="p-2.5 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/15 text-[#C9A84C] w-fit">
                          <Zap className="h-5 w-5" />
                        </div>
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#E8E8E8]">Friday Session Drawdown Notice</p>
                          <p className="text-xs text-zinc-400 font-light leading-relaxed">
                            Your Friday trades show a <span className="text-[#C9A84C] font-medium">40% lower win rate</span> than other days, averaging a negative return. This correlates with over-trading right before market close. Consider reviewing your Friday setup requirements.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Teaser CTA */}
                  <div className="z-10 pt-2 flex justify-between items-center">
                    <span className="text-[9px] text-zinc-500 font-light uppercase tracking-wider">
                      {tradesList.length === 0 ? "Audit code: TX-AI-PENDING" : "Audit code: TX-AI-04"}
                    </span>
                    <button
                      onClick={() => console.log('Open Full AI Report')}
                      disabled={tradesList.length === 0}
                      className="text-xs font-medium text-[#C9A84C] hover:text-[#DFBE64] disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none"
                    >
                      View Full Report
                    </button>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

              </section>
            </>
          ) : activeTab === 'trades' ? (
            <TradesTab
              trades={activeAccountTrades}
              onViewTrade={(trade) => {
                setSelectedTrade(trade);
                setIsTradeDetailOpen(true);
              }}
            />
          ) : activeTab === 'strategies' ? (
            <StrategiesTab
              userProfile={userProfile}
              onUpdateProfile={onUpdateProfile}
              trades={tradesList}
              showToast={showToast}
            />
          ) : activeTab === 'settings' ? (
            <SettingsTab
              userProfile={userProfile}
              onUpdateProfile={onUpdateProfile}
              onDeleteAccount={onDeleteAccount}
              onDeleteAllTrades={handleDeleteAllTrades}
              tradesCount={tradesList.length}
              showToast={showToast}
            />
          ) : activeTab === 'accounts' ? (
            <AccountsTab
              accounts={accountsList}
              activeAccountId={activeAccountId}
              onSwitchAccount={handleSwitchAccount}
              trades={tradesList}
              onUpdateAccounts={fetchAccounts}
              onDeleteAccount={async (accountId) => {
                const user = (await supabase.auth.getUser()).data.user;
                if (!user) return;
                const { error } = await supabase
                  .from('accounts')
                  .delete()
                  .eq('id', accountId)
                  .eq('user_id', user.id);
                if (error) {
                  console.error('Error deleting account:', error);
                  alert('Error deleting account: ' + error.message);
                  return;
                }
                showToast('Account successfully deleted', 'success');
                await fetchAccounts();
                await fetchTrades();
              }}
              showToast={showToast}
            />
          ) : activeTab === 'risk' ? (
            <RiskTab
              activeAccount={activeAccount}
              trades={tradesList}
              userProfile={userProfile}
            />
          ) : null}
          </div>
        </main>
      </div>

      <LogTradePanel
        isOpen={isLogTradeOpen}
        onClose={() => setIsLogTradeOpen(false)}
        onSave={handleSaveTrade}
        accounts={accountsList}
        onGoToAccounts={() => {
          setIsLogTradeOpen(false);
          setActiveTab('accounts');
        }}
      />

      <TradeDetailPanel
        trade={selectedTrade}
        isOpen={isTradeDetailOpen}
        onClose={() => {
          setIsTradeDetailOpen(false);
          setSelectedTrade(null);
        }}
        onDelete={handleDeleteTrade}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />

    </div>
  );
};
