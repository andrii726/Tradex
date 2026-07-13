import { useState } from 'react';
import { User, Bell, Sliders, Lock, Palette, Check, ShieldAlert } from 'lucide-react';
import type { OnboardingData } from './OnboardingFlow';
import { ASSETS, ASSET_CATEGORIES } from '../lib/assets';

interface SettingsTabProps {
  userProfile: OnboardingData | null;
  onUpdateProfile: (updatedData: Partial<OnboardingData>) => void;
  onDeleteAccount: () => void;
  onDeleteAllTrades: () => Promise<void>;
  tradesCount: number;
  showToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export const SettingsTab = ({ userProfile, onUpdateProfile, onDeleteAccount, onDeleteAllTrades, tradesCount, showToast }: SettingsTabProps) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'model' | 'notifications' | 'account' | 'appearance'>('profile');

  // ----------------------------------------------------
  // PROFILE SUB-TAB STATE
  // ----------------------------------------------------
  const [fullName, setFullName] = useState(userProfile?.fullName || 'Alexis Carter');
  const email = userProfile?.email || 'alexis.carter@tradex.io';
  const [experience, setExperience] = useState(userProfile?.experience || 'intermediate');
  const [startingBalance, setStartingBalance] = useState(userProfile?.startingBalance !== undefined && userProfile?.startingBalance !== null ? String(userProfile.startingBalance) : '10000');
  const [avatar, setAvatar] = useState(userProfile?.avatar || '');
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileSaving(true);
    setTimeout(() => {
      setIsProfileSaving(false);
      setProfileSaved(true);
      onUpdateProfile({ fullName, experience, startingBalance: Number(startingBalance) || 0 });
      if (showToast) {
        showToast('Profile settings saved successfully', 'success');
      }
      setTimeout(() => setProfileSaved(false), 2000);
    }, 800);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size is too large! Maximum limit is 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAvatar(base64String);
        onUpdateProfile({ avatar: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  // ----------------------------------------------------
  // TRADING MODEL SUB-TAB STATE
  // ----------------------------------------------------
  const [strategyName, setStrategyName] = useState(userProfile?.strategyName || 'London Breakout');
  const [selectedSessions, setSelectedSessions] = useState<string[]>(userProfile?.sessions || ['London', 'New York']);
  const [selectedTimeframes, setSelectedTimeframes] = useState<string[]>(userProfile?.timeframes || ['M15', 'H1']);
  const [preferredPairs, setPreferredPairs] = useState<string[]>(userProfile?.preferredPairs || ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'XAU/USD', 'GBP/JPY', 'EUR/GBP']);
  const [entryRules, setEntryRules] = useState(userProfile?.entryRules || '1. Price sweeps previous session high/low.\n2. M15 market structure shift.\n3. Fair Value Gap entry on pullback.');
  const [exitRules, setExitRules] = useState(userProfile?.exitRules || '1. Take Profit at next key liquidity level.\n2. Stop Loss below swing low.');
  const [riskPerTrade, setRiskPerTrade] = useState(userProfile?.riskPerTrade || '1.0');
  
  const [isModelSaving, setIsModelSaving] = useState(false);
  const [modelSaved, setModelSaved] = useState(false);

  const AVAILABLE_SESSIONS = ['Asian', 'London', 'New York', 'Overlap'];
  const AVAILABLE_TIMEFRAMES = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1'];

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

  const togglePreferredPair = (pair: string) => {
    setPreferredPairs(prev =>
      prev.includes(pair) ? prev.filter(p => p !== pair) : [...prev, pair]
    );
  };

  const handleSaveModel = (e: React.FormEvent) => {
    e.preventDefault();
    setIsModelSaving(true);
    setTimeout(() => {
      setIsModelSaving(false);
      setModelSaved(true);
      onUpdateProfile({
        strategyName,
        sessions: selectedSessions,
        timeframes: selectedTimeframes,
        preferredPairs,
        entryRules,
        exitRules,
        riskPerTrade
      });
      if (showToast) {
        showToast('Trading model parameters updated', 'success');
      }
      setTimeout(() => setModelSaved(false), 2000);
    }, 800);
  };

  // ----------------------------------------------------
  // NOTIFICATIONS SUB-TAB STATE
  // ----------------------------------------------------
  const [notifyBreaches, setNotifyBreaches] = useState(userProfile?.notifyBreaches !== false);
  const [weeklyReport, setWeeklyReport] = useState(userProfile?.weeklyReport !== false);
  const [dailyReminder, setDailyReminder] = useState(!!userProfile?.dailyReminder);
  const [marketingUpdates, setMarketingUpdates] = useState(!!userProfile?.marketingUpdates);
  
  const [isNotifSaving, setIsNotifSaving] = useState(false);
  const [notifSaved, setNotifSaved] = useState(false);

  const handleSaveNotifs = () => {
    setIsNotifSaving(true);
    setTimeout(() => {
      setIsNotifSaving(false);
      setNotifSaved(true);
      onUpdateProfile({
        notifyBreaches,
        weeklyReport,
        dailyReminder,
        marketingUpdates
      });
      if (showToast) {
        showToast('Notification preferences updated', 'success');
      }
      setTimeout(() => setNotifSaved(false), 2000);
    }, 800);
  };

  // ----------------------------------------------------
  // ACCOUNT SUB-TAB STATE
  // ----------------------------------------------------
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [bulkDeleteConfirmText, setBulkDeleteConfirmText] = useState('');
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const handleBulkDeleteConfirm = async () => {
    setIsBulkDeleting(true);
    try {
      await onDeleteAllTrades();
      setIsBulkDeleteModalOpen(false);
      setBulkDeleteConfirmText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) return;
    setIsPasswordUpdating(true);
    setTimeout(() => {
      setIsPasswordUpdating(false);
      setPasswordUpdated(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      if (showToast) {
        showToast('Password updated successfully', 'success');
      }
      setTimeout(() => setPasswordUpdated(false), 2000);
    }, 1000);
  };

  // ----------------------------------------------------
  // APPEARANCE SUB-TAB STATE
  // ----------------------------------------------------
  const [selectedTheme, setSelectedTheme] = useState(userProfile?.theme || 'midnight-gold');

  const handleSelectTheme = (themeId: string) => {
    setSelectedTheme(themeId);
    onUpdateProfile({ theme: themeId });
    if (showToast) {
      showToast('Theme updated successfully', 'success');
    }
  };

  const THEMES = [
    {
      id: 'midnight-gold',
      name: 'Midnight Gold',
      description: 'Elegant deep dark background with gold accents',
      colorPreview: 'bg-[#C9A84C]',
      active: selectedTheme === 'midnight-gold',
      comingSoon: false,
    },
    {
      id: 'cyberpunk-mint',
      name: 'Cyberpunk Mint',
      description: 'Vibrant neon green styling over dark obsidian panels',
      colorPreview: 'bg-[#10b981]',
      active: selectedTheme === 'cyberpunk-mint',
      comingSoon: false,
    },
    {
      id: 'classic-steel',
      name: 'Classic Steel',
      description: 'Clean monochrome steel gray aesthetics',
      colorPreview: 'bg-zinc-400',
      active: selectedTheme === 'classic-steel',
      comingSoon: false,
    },
  ];

  // Get initials for profile avatar
  const profileInitials = fullName
    .split(' ')
    .map(name => name[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-sm font-bold text-[#E8E8E8] tracking-widest uppercase flex items-center select-none">
          <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full mr-2" />
          Settings
        </h1>
        <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-0.5 select-none">
          Manage your account and trading configuration
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="glass-panel rounded-xl min-h-[500px] flex flex-col md:flex-row overflow-hidden shadow-2xl relative">
        
        {/* ================= LEFT SIDEBAR TABS ================= */}
        <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-[#C9A84C]/5 bg-[#0A0A0A]/40 p-4 shrink-0 flex flex-row md:flex-col space-x-2 md:space-x-0 md:space-y-2.5 overflow-x-auto md:overflow-x-visible scrollbar-none">
          
          {/* Profile */}
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg text-xs transition-all duration-200 select-none whitespace-nowrap cursor-pointer ${
              activeSubTab === 'profile'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/25 shadow-md shadow-[#C9A84C]/5 font-semibold'
                : 'text-zinc-400 hover:text-[#E8E8E8] hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </button>

          {/* Trading Model */}
          <button
            onClick={() => setActiveSubTab('model')}
            className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg text-xs transition-all duration-200 select-none whitespace-nowrap cursor-pointer ${
              activeSubTab === 'model'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/25 shadow-md shadow-[#C9A84C]/5 font-semibold'
                : 'text-zinc-400 hover:text-[#E8E8E8] hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>Trading Model</span>
          </button>

          {/* Notifications */}
          <button
            onClick={() => setActiveSubTab('notifications')}
            className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg text-xs transition-all duration-200 select-none whitespace-nowrap cursor-pointer ${
              activeSubTab === 'notifications'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/25 shadow-md shadow-[#C9A84C]/5 font-semibold'
                : 'text-zinc-400 hover:text-[#E8E8E8] hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Notifications</span>
          </button>

          {/* Account */}
          <button
            onClick={() => setActiveSubTab('account')}
            className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg text-xs transition-all duration-200 select-none whitespace-nowrap cursor-pointer ${
              activeSubTab === 'account'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/25 shadow-md shadow-[#C9A84C]/5 font-semibold'
                : 'text-zinc-400 hover:text-[#E8E8E8] hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <Lock className="h-4 w-4" />
            <span>Account</span>
          </button>

          {/* Appearance */}
          <button
            onClick={() => setActiveSubTab('appearance')}
            className={`flex items-center space-x-3 w-full px-4 py-3 text-left rounded-lg text-xs transition-all duration-200 select-none whitespace-nowrap cursor-pointer ${
              activeSubTab === 'appearance'
                ? 'text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/25 shadow-md shadow-[#C9A84C]/5 font-semibold'
                : 'text-zinc-400 hover:text-[#E8E8E8] hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <Palette className="h-4 w-4" />
            <span>Appearance</span>
          </button>

        </div>

        {/* ================= RIGHT CONTENT PANE ================= */}
        <div className="flex-1 p-6 md:p-8 bg-[#0D0D0D]/60 overflow-y-auto">
          
          {/* 1. PROFILE SUB-TAB */}
          {activeSubTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6 max-w-xl">
              <div className="space-y-1 select-none">
                <h3 className="text-sm font-semibold text-zinc-300">Trader Profile</h3>
                <p className="text-[10px] text-zinc-500">Configure your personal detail records</p>
              </div>

              {/* Avatar upload display */}
              <div className="flex items-center space-x-4 bg-[#141414]/30 border border-zinc-900 rounded-xl p-4 select-none">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Profile Avatar"
                    className="w-14 h-14 rounded-full object-cover border border-[#C9A84C]/35"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full border border-[#C9A84C]/35 bg-[#C9A84C]/10 flex items-center justify-center text-sm font-bold text-[#C9A84C]">
                    {profileInitials}
                  </div>
                )}
                <div>
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="text-[10px] font-bold text-[#C9A84C] hover:text-[#DFBE64] hover:underline transition-colors uppercase tracking-wider focus:outline-none cursor-pointer"
                  >
                    Change Avatar Photo
                  </label>
                  <p className="text-[8px] text-zinc-600 uppercase tracking-wider mt-1">PNG, JPG up to 2MB</p>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none font-medium">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={email}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#141414]/50 border border-white/5 text-xs text-zinc-500 cursor-not-allowed select-none focus:outline-none"
                  />
                </div>

                {/* Experience Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Trading Experience</label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-zinc-300 focus:text-zinc-100 focus:border-[#C9A84C] focus:outline-none transition-all cursor-pointer font-medium"
                  >
                    <option value="beginner">Beginner (&lt; 1 year)</option>
                    <option value="intermediate">Intermediate (1-3 years)</option>
                    <option value="advanced">Advanced (3-5 years)</option>
                    <option value="professional">Professional (5+ years)</option>
                  </select>
                </div>

                {/* Starting Account Balance */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none font-medium">Starting Account Balance</label>
                  <div className="relative group">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 select-none group-focus-within:text-[#C9A84C] transition-colors duration-300">$</span>
                    <input
                      type="number"
                      required
                      min="0"
                      value={startingBalance}
                      onChange={(e) => setStartingBalance(e.target.value)}
                      className="w-full h-10 pl-7 pr-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isProfileSaving}
                  className="px-6 py-2.5 rounded-lg bg-[#C9A84C] disabled:bg-[#C9A84C]/60 text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1.5"
                >
                  {isProfileSaving ? (
                    <span>Saving...</span>
                  ) : profileSaved ? (
                    <span className="flex items-center text-zinc-950 font-bold"><Check className="h-3.5 w-3.5 mr-1 text-zinc-950" /> Saved</span>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* 2. TRADING MODEL SUB-TAB */}
          {activeSubTab === 'model' && (
            <form onSubmit={handleSaveModel} className="space-y-6 max-w-xl">
              <div className="space-y-1 select-none">
                <h3 className="text-sm font-semibold text-zinc-300">Trading Model</h3>
                <p className="text-[10px] text-zinc-500">Configure parameters used in rule audit validation checks</p>
              </div>

              <div className="space-y-4">
                {/* Strategy Name */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Strategy Name</label>
                  <input
                    type="text"
                    required
                    value={strategyName}
                    onChange={(e) => setStrategyName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none"
                  />
                </div>

                {/* Sessions Multi-select Chips */}
                <div className="space-y-2">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Sessions Traded</label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SESSIONS.map((session) => {
                      const isSelected = selectedSessions.includes(session);
                      return (
                        <button
                          key={session}
                          type="button"
                          onClick={() => toggleSession(session)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider border transition-all cursor-pointer ${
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
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Timeframes Used</label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_TIMEFRAMES.map((tf) => {
                      const isSelected = selectedTimeframes.includes(tf);
                      return (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => toggleTimeframe(tf)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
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

                {/* Preferred Assets by Category */}
                <div className="space-y-2.5 border-t border-zinc-900 pt-3">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Preferred Assets</label>
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                    {ASSET_CATEGORIES.map((category) => {
                      const categoryAssets = ASSETS.filter(a => a.category === category);
                      return (
                        <div key={category} className="space-y-1.5">
                          <span className="text-[9px] font-bold text-[#C9A84C] uppercase tracking-widest block select-none">
                            {category}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {categoryAssets.map((asset) => {
                              const isSelected = preferredPairs.includes(asset.symbol);
                              return (
                                <button
                                  type="button"
                                  key={asset.symbol}
                                  onClick={() => togglePreferredPair(asset.symbol)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wide transition-all border cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#C9A84C]/10 border-[#C9A84C] text-[#C9A84C] shadow-sm shadow-[#C9A84C]/5'
                                      : 'bg-[#141414] border-white/10 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                                  }`}
                                >
                                  {asset.symbol}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Risk Per Trade */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Risk Per Trade (%)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={riskPerTrade}
                      onChange={(e) => setRiskPerTrade(e.target.value)}
                      className="w-full h-10 pl-3.5 pr-8 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none font-mono"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500 select-none">%</span>
                  </div>
                </div>

                {/* Entry Rules */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Entry Rules Checklist</label>
                  <textarea
                    rows={3}
                    value={entryRules}
                    onChange={(e) => setEntryRules(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none leading-relaxed resize-none"
                  />
                </div>

                {/* Exit Rules */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Exit Rules Checklist</label>
                  <textarea
                    rows={3}
                    value={exitRules}
                    onChange={(e) => setExitRules(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-600 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none leading-relaxed resize-none"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isModelSaving}
                  className="px-6 py-2.5 rounded-lg bg-[#C9A84C] disabled:bg-[#C9A84C]/60 text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1.5"
                >
                  {isModelSaving ? (
                    <span>Saving...</span>
                  ) : modelSaved ? (
                    <span className="flex items-center text-zinc-950 font-bold"><Check className="h-3.5 w-3.5 mr-1 text-zinc-950" /> Saved</span>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* 3. NOTIFICATIONS SUB-TAB */}
          {activeSubTab === 'notifications' && (
            <div className="space-y-6 max-w-xl">
              <div className="space-y-1 select-none">
                <h3 className="text-sm font-semibold text-zinc-300">Notification Alerts</h3>
                <p className="text-[10px] text-zinc-500">Configure alert rules for performance and compliance reviews</p>
              </div>

              <div className="space-y-4">
                {/* Switch 1: Rule breaches */}
                <div className="flex items-center justify-between bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 select-none">
                  <div className="space-y-1 max-w-[80%]">
                    <span className="block text-xs font-semibold text-zinc-300">Notify me on rule breaches</span>
                    <span className="block text-[10px] text-zinc-600 leading-normal">Triggers instant visual warning prompts whenever logged trades violate checklist rules.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyBreaches(!notifyBreaches)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 focus:outline-none cursor-pointer ${
                      notifyBreaches ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                      notifyBreaches ? 'translate-x-[18px]' : 'translate-x-[2px]'
                    }`} />
                  </button>
                </div>

                {/* Switch 2: Weekly Performance Report */}
                <div className="flex items-center justify-between bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 select-none">
                  <div className="space-y-1 max-w-[80%]">
                    <span className="block text-xs font-semibold text-zinc-300">Weekly performance report email</span>
                    <span className="block text-[10px] text-zinc-600 leading-normal">Receive a comprehensive PDF breakdown of your trading metrics and streak statistics every Sunday.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWeeklyReport(!weeklyReport)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 focus:outline-none cursor-pointer ${
                      weeklyReport ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                      weeklyReport ? 'translate-x-[18px]' : 'translate-x-[2px]'
                    }`} />
                  </button>
                </div>

                {/* Switch 3: Daily trade reminder */}
                <div className="flex items-center justify-between bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 select-none">
                  <div className="space-y-1 max-w-[80%]">
                    <span className="block text-xs font-semibold text-zinc-300">Daily trade reminder</span>
                    <span className="block text-[10px] text-zinc-600 leading-normal">Get nudged to log open positions before the New York session closes.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDailyReminder(!dailyReminder)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 focus:outline-none cursor-pointer ${
                      dailyReminder ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                      dailyReminder ? 'translate-x-[18px]' : 'translate-x-[2px]'
                    }`} />
                  </button>
                </div>

                {/* Switch 4: Marketing updates */}
                <div className="flex items-center justify-between bg-[#141414]/15 border border-zinc-900 rounded-xl p-4 select-none">
                  <div className="space-y-1 max-w-[80%]">
                    <span className="block text-xs font-semibold text-zinc-300">Marketing updates</span>
                    <span className="block text-[10px] text-zinc-600 leading-normal">Stay up to date with new features, webinars, and educational Forex strategy resources.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMarketingUpdates(!marketingUpdates)}
                    className={`w-9 h-5 rounded-full relative transition-colors duration-200 focus:outline-none cursor-pointer ${
                      marketingUpdates ? 'bg-[#C9A84C]' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-[#060606] absolute top-[2px] transition-transform duration-200 ${
                      marketingUpdates ? 'translate-x-[18px]' : 'translate-x-[2px]'
                    }`} />
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveNotifs}
                  disabled={isNotifSaving}
                  className="px-6 py-2.5 rounded-lg bg-[#C9A84C] disabled:bg-[#C9A84C]/60 text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1.5"
                >
                  {isNotifSaving ? (
                    <span>Saving...</span>
                  ) : notifSaved ? (
                    <span className="flex items-center text-zinc-950 font-bold"><Check className="h-3.5 w-3.5 mr-1 text-zinc-950" /> Saved</span>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* 4. ACCOUNT SUB-TAB */}
          {activeSubTab === 'account' && (
            <div className="space-y-8 max-w-xl">
              
              {/* Change Password Form */}
              <form onSubmit={handleUpdatePassword} className="space-y-6">
                <div className="space-y-1 select-none">
                  <h3 className="text-sm font-semibold text-zinc-300">Change Password</h3>
                  <p className="text-[10px] text-zinc-500">Update security parameters for your profile</p>
                </div>

                <div className="space-y-4">
                  {/* Current Password */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Current Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-700 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none font-mono"
                    />
                  </div>

                  {/* New Password */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-700 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none font-mono"
                    />
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-700 focus:border-[#C9A84C] focus:shadow-[0_0_12px_rgba(201,168,76,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isPasswordUpdating || !currentPassword || !newPassword || !confirmPassword}
                    className="px-6 py-2.5 rounded-lg bg-[#C9A84C] disabled:bg-[#C9A84C]/20 disabled:text-zinc-600 disabled:cursor-not-allowed text-[#1E1A0E] text-[10px] font-bold tracking-wider uppercase hover:bg-[#DFBE64] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-[#C9A84C]/5 focus:outline-none cursor-pointer flex items-center space-x-1.5"
                  >
                    {isPasswordUpdating ? (
                      <span>Updating...</span>
                    ) : passwordUpdated ? (
                      <span className="flex items-center text-zinc-950 font-bold"><Check className="h-3.5 w-3.5 mr-1 text-zinc-950" /> Password Updated</span>
                    ) : (
                      <span>Update Password</span>
                    )}
                  </button>
                </div>
              </form>

              {/* Divider */}
              <div className="h-[1px] bg-zinc-900" />

              {/* Danger Zone */}
              <div className="space-y-4 select-none">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center">
                    <ShieldAlert className="h-4 w-4 mr-1.5" /> Danger Zone
                  </h4>
                  <p className="text-[10px] text-zinc-500 font-light">Irreversible actions relating to your trading profile data</p>
                </div>

                <div className="border border-red-900/35 bg-red-950/5 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-red-400">Delete Account</span>
                    <p className="text-[10px] text-red-400/60 leading-normal max-w-[380px]">
                      Permanently erase all historical trade logs, analytics metrics, strategy rules, and configurations. This action cannot be undone.
                    </p>
                  </div>
                  {!isConfirmDeleteOpen ? (
                    <button
                      type="button"
                      onClick={() => setIsConfirmDeleteOpen(true)}
                      className="px-4 py-2 border border-red-500/50 hover:bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer whitespace-nowrap"
                    >
                      Delete Account
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={onDeleteAccount}
                        className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer whitespace-nowrap"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsConfirmDeleteOpen(false)}
                        className="px-3.5 py-2 border border-zinc-700 hover:bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="border border-red-900/35 bg-red-950/5 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-red-400">Clear Trade History</span>
                    <p className="text-[10px] text-red-400/60 leading-normal max-w-[380px]">
                      Permanently wipe all audited trade logs, equity curve history, and compliance metrics. Your profile and strategy rules will be kept. This action cannot be undone.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBulkDeleteModalOpen(true)}
                    className="px-4 py-2 border border-red-500/50 hover:bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer whitespace-nowrap"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. APPEARANCE SUB-TAB */}
          {activeSubTab === 'appearance' && (
            <div className="space-y-6">
              <div className="space-y-1 select-none">
                <h3 className="text-sm font-semibold text-zinc-300">Theme Appearance</h3>
                <p className="text-[10px] text-zinc-500">Customize visual theme profiles for your workspace interface</p>
              </div>

              {/* Theme cards list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 select-none">
                {THEMES.map((theme) => (
                  <div
                    key={theme.id}
                    onClick={() => !theme.comingSoon && handleSelectTheme(theme.id)}
                    className={`border rounded-xl p-5 flex flex-col justify-between h-40 transition-all ${
                      theme.comingSoon
                        ? 'border-zinc-900 bg-zinc-950/20 opacity-40 cursor-not-allowed'
                        : selectedTheme === theme.id
                          ? 'border-[#C9A84C] bg-[#C9A84C]/5 cursor-pointer shadow-md shadow-[#C9A84C]/5'
                          : 'border-zinc-900 bg-[#141414]/10 hover:border-zinc-800 cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <span className={`text-xs font-semibold ${selectedTheme === theme.id ? 'text-[#C9A84C]' : 'text-zinc-300'}`}>
                          {theme.name}
                        </span>
                        <p className="text-[10px] text-zinc-500 leading-normal max-w-[180px]">{theme.description}</p>
                      </div>

                      {/* Theme Indicator Color Bullet */}
                      <div className={`w-3.5 h-3.5 rounded-full border border-black/50 ${theme.colorPreview}`} />
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      {theme.comingSoon ? (
                        <span className="text-[8px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-500 uppercase tracking-widest">Coming Soon</span>
                      ) : selectedTheme === theme.id ? (
                        <span className="text-[9px] font-bold text-[#C9A84C] flex items-center uppercase tracking-wider">
                          <Check className="h-3 w-3 mr-1" /> Active
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold text-zinc-600 uppercase tracking-wider group-hover:text-zinc-400">Activate Theme</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            onClick={() => {
              if (!isBulkDeleting) {
                setIsBulkDeleteModalOpen(false);
                setBulkDeleteConfirmText('');
              }
            }}
            className="absolute inset-0 bg-[#000000]/65 backdrop-blur-sm transition-opacity"
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-md bg-[#0D0D0D] border border-red-900/35 rounded-xl p-6 shadow-2xl z-10 flex flex-col space-y-4 animate-fadeIn">
            {/* Header */}
            <div className="flex items-start space-x-3 select-none">
              <div className="p-2 bg-red-950/30 border border-red-900/40 rounded-lg text-red-400">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#E8E8E8] tracking-wide">Clear Trade History</h3>
                <p className="text-[10px] text-zinc-500">Wiping all audited logs ({tradesCount} {tradesCount === 1 ? 'trade' : 'trades'})</p>
              </div>
            </div>

            {/* Warning Message */}
            <div className="p-3 bg-red-950/10 border border-red-900/20 rounded-lg select-none">
              <p className="text-[10px] text-red-400/80 leading-normal font-light">
                <span className="font-semibold uppercase tracking-wider block mb-1">Warning</span>
                This action is irreversible. All of your historical trading records, equity curve data, and calendar entries will be deleted forever.
              </p>
            </div>

            {/* Confirmation input */}
            <div className="space-y-2">
              <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold select-none">
                Type <span className="text-red-400 font-bold">DELETE</span> to confirm
              </label>
              <input
                type="text"
                placeholder="Type DELETE"
                value={bulkDeleteConfirmText}
                onChange={(e) => setBulkDeleteConfirmText(e.target.value)}
                disabled={isBulkDeleting}
                className="w-full h-10 px-3.5 rounded-lg bg-[#141414] border border-white/10 text-xs text-[#E8E8E8] placeholder-zinc-700 focus:border-red-500 focus:shadow-[0_0_12px_rgba(239,68,68,0.15)] focus:bg-[#0c0c0c] transition-all focus:outline-none uppercase font-mono font-medium disabled:opacity-50"
              />
            </div>

            {/* Action buttons */}
            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={handleBulkDeleteConfirm}
                disabled={bulkDeleteConfirmText !== 'DELETE' || isBulkDeleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-950/20 disabled:text-red-900/40 disabled:border-red-950/10 disabled:cursor-not-allowed text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer flex justify-center items-center"
              >
                {isBulkDeleting ? 'Clearing History...' : 'Confirm Delete All'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsBulkDeleteModalOpen(false);
                  setBulkDeleteConfirmText('');
                }}
                disabled={isBulkDeleting}
                className="flex-1 py-2.5 border border-zinc-700 hover:bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all focus:outline-none cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
