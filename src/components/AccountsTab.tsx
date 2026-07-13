import { useState, useEffect } from 'react';
import { Plus, Wallet, Check, X, Flame, DollarSign } from 'lucide-react';
import type { TradeRecord } from './mockTradesData';
import type { Account } from './DashboardScreen';
import { AccountDetailPanel } from './AccountDetailPanel';
import { supabase } from '../lib/supabaseClient';
import { AnimatedCounter } from './AnimatedCounter';

interface AccountsTabProps {
  accounts: Account[];
  activeAccountId: string | null;
  onSwitchAccount: (id: string) => Promise<void>;
  trades: TradeRecord[];
  onUpdateAccounts: () => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  showToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export const AccountsTab = ({
  accounts,
  activeAccountId,
  onSwitchAccount,
  trades,
  onUpdateAccounts,
  onDeleteAccount,
  showToast,
}: AccountsTabProps) => {
  const formatCurrency = (val: number) => `$${Math.round(val).toLocaleString()}`;
  const formatPercent = (val: number) => `${Math.round(val)}%`;
  const formatInt = (val: number) => String(Math.round(val));

  // Details slide-out state
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // New account slide-out state
  const [isNewAccountOpen, setIsNewAccountOpen] = useState(false);
  const [newAccountAnimate, setNewAccountAnimate] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'Prop Firm' | 'Live' | 'Demo'>('Live');
  const [startingBalance, setStartingBalance] = useState('');
  const [profitTarget, setProfitTarget] = useState('');
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle slide-out transitions
  useEffect(() => {
    if (isNewAccountOpen) {
      setErrorMsg('');
      const timer = setTimeout(() => setNewAccountAnimate(true), 10);
      return () => clearTimeout(timer);
    } else {
      setNewAccountAnimate(false);
    }
  }, [isNewAccountOpen]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user || userError) {
        throw new Error('User authentication error. Please log in again.');
      }

      if (!name.trim()) {
        throw new Error('Account name is required.');
      }

      const balanceNum = parseFloat(startingBalance);
      if (isNaN(balanceNum) || balanceNum <= 0) {
        throw new Error('Starting balance must be a valid number greater than 0.');
      }

      let targetNum: number | null = null;
      let drawdownNum: number | null = null;

      if (accountType === 'Prop Firm') {
        if (profitTarget) {
          targetNum = parseFloat(profitTarget);
          if (isNaN(targetNum) || targetNum <= 0) {
            throw new Error('Profit target must be a positive number.');
          }
        }
        if (maxDrawdownLimit) {
          drawdownNum = parseFloat(maxDrawdownLimit);
          if (isNaN(drawdownNum) || drawdownNum <= 0) {
            throw new Error('Max drawdown limit must be a positive number.');
          }
          if (drawdownNum >= balanceNum) {
            throw new Error('Max drawdown floor limit cannot be greater than or equal to the starting balance.');
          }
        }
      }

      const newId = `acc-${Date.now()}`;
      
      // If this is the only account, we can activate it
      const shouldActivate = accounts.length === 0;

      const { error: insertError } = await supabase.from('accounts').insert({
        id: newId,
        user_id: user.id,
        name: name.trim(),
        account_type: accountType,
        starting_balance: balanceNum,
        profit_target: targetNum,
        max_drawdown_limit: drawdownNum,
        is_active: shouldActivate
      });

      if (insertError) {
        throw insertError;
      }

      // Reset form
      setName('');
      setAccountType('Live');
      setStartingBalance('');
      setProfitTarget('');
      setMaxDrawdownLimit('');
      
      // Close drawer
      setNewAccountAnimate(false);
      setTimeout(() => setIsNewAccountOpen(false), 300);

      // Refresh accounts list
      await onUpdateAccounts();
      if (showToast) {
        showToast('Account successfully created', 'success');
      }
      
      if (shouldActivate) {
        await onSwitchAccount(newId);
      }
    } catch (err: any) {
      console.error('Error creating account:', err);
      setErrorMsg(err.message || 'An error occurred during account creation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAccountDetails = (acc: Account) => {
    setSelectedAccount(acc);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6 text-left select-none relative">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h2 className="text-sm font-bold text-[#E8E8E8] tracking-widest uppercase flex items-center">
            <Wallet className="h-4.5 w-4.5 text-[#C9A84C] mr-2" />
            Account Management
          </h2>
          <p className="text-[10px] text-zinc-500 mt-0.5">Configure trading balances, prop firm parameters, and view performance curves</p>
        </div>

        <button
          onClick={() => setIsNewAccountOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Account</span>
        </button>
      </div>

      {/* Grid of Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => {
          const accountTrades = trades.filter((t) => t.accountId === acc.id);
          const totalTrades = accountTrades.length;
          const wins = accountTrades.filter((t) => t.result === 'Win');
          const winRate = totalTrades > 0 ? Math.round((wins.length / totalTrades) * 100) : 0;
          
          const netPnl = accountTrades.reduce((accPnl, t) => {
            const val = Number(t.pnl) || 0;
            return t.result === 'Win' ? accPnl + val : t.result === 'Loss' ? accPnl - val : accPnl;
          }, 0);

          const currentBalance = acc.startingBalance + netPnl;

          return (
            <div
              key={acc.id}
              onClick={() => openAccountDetails(acc)}
              className={`glass-panel rounded-xl p-5 border transition-all duration-300 relative overflow-hidden group cursor-pointer flex flex-col justify-between min-h-[220px] select-none hover:border-[#C9A84C]/35 ${
                acc.id === activeAccountId
                  ? 'border-[#C9A84C]/30 bg-[#C9A84C]/1'
                  : 'border-zinc-900 hover:bg-[#141414]/10'
              }`}
            >
              {/* Card Header */}
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2 truncate pr-2">
                    <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full shrink-0" />
                    <h3 className="text-xs font-bold text-[#E8E8E8] tracking-wide truncate max-w-[150px]">
                      {acc.name}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                      acc.accountType === 'Prop Firm'
                        ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20'
                        : acc.accountType === 'Live'
                          ? 'text-emerald-400 bg-emerald-950/20 border border-emerald-500/10'
                          : 'text-blue-400 bg-blue-950/20 border border-blue-500/10'
                    }`}>
                      {acc.accountType}
                    </span>

                    {acc.id === activeAccountId && (
                      <span className="flex items-center space-x-0.5 px-2 py-0.5 bg-[#C9A84C] text-[#1E1A0E] text-[8px] font-bold uppercase tracking-wider rounded">
                        <Check className="h-2.5 w-2.5" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Account Balances */}
                <div className="grid grid-cols-2 gap-4 mt-4 select-none">
                  <div>
                    <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Starting Balance</span>
                    <span className="text-xs font-semibold text-zinc-400 font-mono block mt-0.5">
                      <AnimatedCounter value={acc.startingBalance} formatter={formatCurrency} />
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-zinc-500 uppercase tracking-wider font-semibold">Current Balance</span>
                    <span className="text-sm font-bold text-[#E8E8E8] font-mono block mt-0.5">
                      <AnimatedCounter value={currentBalance} formatter={formatCurrency} />
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress & Target Section */}
              <div className="mt-4 pt-4 border-t border-zinc-900/60 flex-1 flex flex-col justify-end">
                {acc.accountType === 'Prop Firm' && acc.profitTarget ? (
                  <div className="space-y-3">
                    {/* Profit Target Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-end text-[9px]">
                        <span className="text-zinc-500 uppercase tracking-wider">Profit Target</span>
                        <span className="font-semibold text-zinc-200">
                          <AnimatedCounter value={netPnl} formatter={formatCurrency} /> / ${acc.profitTarget.toLocaleString()}{' '}
                          <span className="text-[#C9A84C]">
                            (<AnimatedCounter value={acc.profitTarget > 0 ? Math.max(0, parseFloat(((netPnl / acc.profitTarget) * 100).toFixed(1))) : 0} formatter={formatPercent} />)
                          </span>
                        </span>
                      </div>
                      <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C9A84C] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, acc.profitTarget > 0 ? (netPnl / acc.profitTarget) * 100 : 0))}%` }}
                        />
                      </div>
                    </div>

                    {/* Max Drawdown Limit Indicator */}
                    {acc.maxDrawdownLimit && (() => {
                      const floorBalance = acc.startingBalance - acc.maxDrawdownLimit;
                      const isViolated = currentBalance <= floorBalance;
                      const isWarning = !isViolated && (currentBalance - floorBalance) < acc.startingBalance * 0.05;
                      return (
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="text-zinc-500 uppercase tracking-wider">Drawdown Floor Limit</span>
                          {isViolated ? (
                            <span className="px-1.5 py-0.5 rounded text-[7px] font-bold bg-red-950/40 border border-red-500/30 text-red-400 uppercase tracking-wider">
                              Violated
                            </span>
                          ) : isWarning ? (
                            <span className="px-1.5 py-0.5 rounded text-[7px] font-bold bg-amber-950/40 border border-amber-500/30 text-amber-400 uppercase tracking-wider animate-pulse">
                              Warning
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[7px] font-bold bg-emerald-950/25 border border-emerald-500/20 text-emerald-400 uppercase tracking-wider">
                              Safe
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* Standard Stats for Live/Demo */
                  <div className="flex justify-between items-center text-[9px] select-none text-zinc-500">
                    <div className="flex flex-col">
                      <span className="uppercase tracking-wider">Win Rate</span>
                      <span className="text-xs font-semibold text-zinc-300 block mt-0.5">
                        <AnimatedCounter value={winRate} formatter={formatPercent} />
                      </span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="uppercase tracking-wider">Total Trades</span>
                      <span className="text-xs font-semibold text-zinc-300 block mt-0.5">
                        <AnimatedCounter value={totalTrades} formatter={formatInt} /> logs
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Glow effect on hover */}
              <div className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#C9A84C]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          );
        })}
      </div>

      {/* Account Details Slide-out Panel */}
      {selectedAccount && (
        <AccountDetailPanel
          account={selectedAccount}
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedAccount(null);
          }}
          accountTrades={trades.filter(t => t.accountId === selectedAccount.id)}
          onSwitchAccount={onSwitchAccount}
          onDeleteAccount={onDeleteAccount}
          isOnlyAccount={accounts.length <= 1}
        />
      )}

      {/* Slide-over New Account Creation Panel */}
      {isNewAccountOpen && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop overlay */}
          <div
            onClick={() => {
              setNewAccountAnimate(false);
              setTimeout(() => setIsNewAccountOpen(false), 300);
            }}
            className={`absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity duration-300 ${
              newAccountAnimate ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Slide-out Container */}
          <div
            className={`relative h-full w-full sm:w-[450px] bg-[#0D0D0D] border-l border-[#C9A84C]/15 flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform z-10 shadow-2xl shadow-black ${
              newAccountAnimate ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#C9A84C]/10 flex justify-between items-start bg-[#0D0D0D] shrink-0">
              <div>
                <h2 className="text-base font-bold text-[#E8E8E8] tracking-wide flex items-center">
                  <Plus className="h-4.5 w-4.5 text-[#C9A84C] mr-2" />
                  New Trading Account
                </h2>
                <p className="text-[10px] text-zinc-500 mt-0.5">Setup separate analytics for prop firms, live funds, or demos</p>
              </div>

              <button
                onClick={() => {
                  setNewAccountAnimate(false);
                  setTimeout(() => setIsNewAccountOpen(false), 300);
                }}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form Scroll Body */}
            <form onSubmit={handleCreateAccount} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin text-left">
              {errorMsg && (
                <div className="p-3.5 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 text-[10px] font-light leading-normal select-none">
                  {errorMsg}
                </div>
              )}

              {/* Account Name */}
              <div className="space-y-1.5">
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Live Personal Account, FTMO Challenge #2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input block w-full px-3 py-2.5 rounded-lg text-xs transition-all placeholder-[#444444] font-light"
                />
              </div>

              {/* Account Type Selector */}
              <div className="space-y-1.5">
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Account Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Live', 'Demo', 'Prop Firm'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setAccountType(type)}
                      className={`py-2 px-3 rounded-lg border text-[10px] font-semibold uppercase tracking-wider transition-all focus:outline-none ${
                        accountType === type
                          ? 'border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/5 font-bold'
                          : 'border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300 bg-[#0e0e0e]/20'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Starting Balance */}
              <div className="space-y-1.5">
                <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Starting Account Balance</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-600 group-focus-within:text-[#C9A84C] transition-colors">
                    <DollarSign className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 10000"
                    value={startingBalance}
                    onChange={(e) => setStartingBalance(e.target.value)}
                    className="glass-input block w-full pl-9 pr-3 py-2.5 rounded-lg text-xs transition-all placeholder-[#444444] font-mono"
                  />
                </div>
                <p className="text-[8px] text-zinc-600 font-light mt-1">Starting funds used as baseline for account equity curves.</p>
              </div>

              {/* Prop Firm Challenges Parameter Group */}
              {accountType === 'Prop Firm' && (
                <div className="space-y-5 bg-[#C9A84C]/2 border border-[#C9A84C]/10 rounded-xl p-4 animate-fade-in">
                  <div className="flex items-center space-x-1.5 border-b border-zinc-900/60 pb-2">
                    <Flame className="h-3.5 w-3.5 text-[#C9A84C]" />
                    <span className="text-[9px] font-bold text-[#C9A84C] uppercase tracking-wider">Prop Challenge Parameters</span>
                  </div>

                  {/* Profit Target */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">Profit Target ($)</label>
                      <span className="text-[8px] text-zinc-600 font-light">(Optional)</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-600">
                        <DollarSign className="h-3.5 w-3.5" />
                      </div>
                      <input
                        type="number"
                        step="any"
                        placeholder="e.g. 1000 (10% target)"
                        value={profitTarget}
                        onChange={(e) => setProfitTarget(e.target.value)}
                        className="glass-input block w-full pl-9 pr-3 py-2.5 rounded-lg text-xs transition-all placeholder-[#444444] font-mono"
                      />
                    </div>
                  </div>

                  {/* Drawdown Floor Limit */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="block text-[9px] text-zinc-500 uppercase tracking-wider font-semibold font-mono">Max Drawdown Floor Limit ($)</label>
                      <span className="text-[8px] text-zinc-600 font-light">(Optional)</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-600">
                        <DollarSign className="h-3.5 w-3.5" />
                      </div>
                      <input
                        type="number"
                        step="any"
                        placeholder="e.g. 9000 (10% max drawdown limit)"
                        value={maxDrawdownLimit}
                        onChange={(e) => setMaxDrawdownLimit(e.target.value)}
                        className="glass-input block w-full pl-9 pr-3 py-2.5 rounded-lg text-xs transition-all placeholder-[#444444] font-mono"
                      />
                    </div>
                    <p className="text-[8px] text-zinc-600 font-light mt-1">Specify the absolute minimum balance limit (e.g. if account starting balance is $10k with a 10% drawdown constraint, the drawdown floor balance is $9k).</p>
                  </div>
                </div>
              )}
            </form>

            {/* Static Bottom Actions */}
            <div className="px-6 py-4 border-t border-[#C9A84C]/10 flex justify-between items-center bg-[#0D0D0D] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNewAccountAnimate(false);
                  setTimeout(() => setIsNewAccountOpen(false), 300);
                }}
                className="text-[10px] text-zinc-500 hover:text-[#C9A84C] transition-colors cursor-pointer font-bold uppercase tracking-widest focus:outline-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateAccount}
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-lg bg-[#C9A84C] text-[#1E1A0E] text-xs font-semibold hover:bg-[#DFBE64] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none flex items-center space-x-1.5"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border border-zinc-950 border-t-transparent rounded-full animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
