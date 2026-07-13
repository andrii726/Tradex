import { useState } from 'react';
import { User, Briefcase, Play, Settings, ArrowLeft, Check, Edit3 } from 'lucide-react';
import { ASSETS, ASSET_CATEGORIES } from '../lib/assets';

export interface OnboardingData {
  fullName: string;
  experience: string;
  preferredPairs: string[];
  strategyName: string;
  sessions: string[];
  timeframes: string[];
  entryRules: string;
  exitRules: string;
  riskPerTrade: string;
  avatar?: string;
  notifyBreaches?: boolean;
  weeklyReport?: boolean;
  dailyReminder?: boolean;
  marketingUpdates?: boolean;
  theme?: string;
  email?: string;
  startingBalance?: number | null;
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  onLogout: () => void;
}

const INITIAL_DATA: OnboardingData = {
  fullName: '',
  experience: '',
  preferredPairs: [],
  strategyName: '',
  sessions: [],
  timeframes: [],
  entryRules: '',
  exitRules: '',
  riskPerTrade: '1.0',
  startingBalance: null,
};


const EXPERIENCE_OPTIONS = [
  { value: 'beginner', label: 'Beginner (< 1 year)' },
  { value: 'intermediate', label: 'Intermediate (1-3 years)' },
  { value: 'advanced', label: 'Advanced (3-5 years)' },
  { value: 'professional', label: 'Professional (5+ years)' },
];

const SESSIONS = ['Asian', 'London', 'New York', 'Overlap'];
const TIMEFRAMES = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1'];

export const OnboardingFlow = ({ onComplete, onLogout }: OnboardingFlowProps) => {
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<OnboardingData>(INITIAL_DATA);

  const updateField = (field: keyof OnboardingData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: 'preferredPairs' | 'sessions' | 'timeframes', item: string) => {
    setFormData((prev) => {
      const current = prev[field] as string[];
      const updated = current.includes(item)
        ? current.filter((x) => x !== item)
        : [...current, item];
      return { ...prev, [field]: updated };
    });
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete(formData);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onLogout();
    }
  };

  const jumpToStep = (targetStep: number) => {
    setStep(targetStep);
  };

  // Step Validations
  const isStepValid = () => {
    switch (step) {
      case 1:
        return (
          formData.fullName.trim() !== '' &&
          formData.experience !== '' &&
          formData.startingBalance !== null &&
          formData.startingBalance !== undefined &&
          !isNaN(formData.startingBalance)
        );
      case 2:
        return formData.strategyName.trim() !== '' && formData.timeframes.length > 0;
      case 3:
        return (
          formData.entryRules.trim() !== '' &&
          formData.exitRules.trim() !== '' &&
          formData.riskPerTrade.trim() !== '' &&
          !isNaN(Number(formData.riskPerTrade))
        );
      case 4:
        return true;
      default:
        return false;
    }
  };

  const progressPercent = (step / 4) * 100;

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col justify-center items-center py-12 px-4 relative select-none">
      {/* Subtle background glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-radial from-[#C9A84C]/3 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-radial from-[#C9A84C]/3 to-transparent blur-3xl pointer-events-none" />

      {/* Small wordmark above the card */}
      <div className="mb-6 text-center z-10">
        <h2 className="text-sm font-light tracking-[0.3em] text-[#C9A84C] uppercase">
          Tradex <span className="font-semibold text-[#E8E8E8]">Journal</span>
        </h2>
        <p className="text-[8px] tracking-[0.3em] text-zinc-500 uppercase mt-1">Setup Wizard</p>
      </div>

      {/* Main wizard glass card */}
      <div className="w-full max-w-[550px] glass-panel rounded-2xl p-6 md:p-8 relative z-10 transition-all duration-300">
        
        {/* Progress header */}
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] tracking-widest text-[#888888] font-light uppercase">
            Step {step} of 4
          </span>
          <span className="text-[10px] tracking-wider text-[#C9A84C] font-semibold uppercase">
            {progressPercent}% Complete
          </span>
        </div>

        {/* Progress Bar container */}
        <div className="w-full h-[2px] bg-zinc-800/60 rounded-full mb-8 overflow-hidden">
          <div
            className="h-full bg-[#C9A84C] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Form Body with local transition */}
        <div className="min-h-[360px] flex flex-col justify-between">
          
          {/* STEP 1: WELCOME + PROFILE */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-lg font-light text-[#E8E8E8] tracking-wide">Let's set up your trading profile</h3>
                <p className="text-xs text-[#888888] font-light mt-1">This helps us personalize your journal and reviews</p>
              </div>

              <div className="space-y-4">
                {/* Full Name input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Full Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      className="glass-input block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm font-light placeholder-[#666666]"
                      placeholder="e.g. Alexis Carter"
                    />
                  </div>
                </div>

                {/* Experience dropdown select */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Trading Experience</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-4 w-4 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
                    </div>
                    <select
                      value={formData.experience}
                      onChange={(e) => updateField('experience', e.target.value)}
                      className="glass-input block w-full pl-10 pr-8 py-2.5 rounded-lg text-sm font-light appearance-none"
                    >
                      <option value="" disabled className="bg-[#141414] text-zinc-600">Select experience level...</option>
                      {EXPERIENCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#141414] text-[#E8E8E8]">{opt.label}</option>
                      ))}
                    </select>
                    {/* Custom Arrow */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#888888]">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Starting Account Balance input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Starting Account Balance</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300">
                      <span className="text-sm font-semibold">$</span>
                    </div>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.startingBalance === null || formData.startingBalance === undefined ? '' : formData.startingBalance}
                      onChange={(e) => updateField('startingBalance', e.target.value === '' ? null : Number(e.target.value))}
                      className="glass-input block w-full pl-8 pr-3 py-2.5 rounded-lg text-sm font-light placeholder-[#666666]"
                      placeholder="10000"
                    />
                  </div>
                </div>

                {/* Preferred Assets by Category */}
                <div className="space-y-3">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Preferred Assets</label>
                  <div className="space-y-4 max-h-[185px] overflow-y-auto pr-1 scrollbar-thin">
                    {ASSET_CATEGORIES.map((category) => {
                      const categoryAssets = ASSETS.filter(a => a.category === category);
                      return (
                        <div key={category} className="space-y-1.5">
                          <span className="text-[9px] font-bold text-[#C9A84C] uppercase tracking-widest block select-none">
                            {category}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {categoryAssets.map((asset) => {
                              const isSelected = formData.preferredPairs.includes(asset.symbol);
                              return (
                                <button
                                  type="button"
                                  key={asset.symbol}
                                  onClick={() => toggleArrayItem('preferredPairs', asset.symbol)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-light tracking-wide transition-all duration-300 border ${
                                    isSelected
                                      ? 'bg-[#C9A84C] text-[#1E1A0E] border-[#C9A84C] font-semibold shadow-sm shadow-[#C9A84C]/20'
                                      : 'bg-transparent border-zinc-900 text-zinc-500 hover:border-zinc-700 hover:text-[#E8E8E8]'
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
              </div>
            </div>
          )}

          {/* STEP 2: TRADING MODEL - BASICS */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-lg font-light text-[#E8E8E8] tracking-wide">Define your trading model</h3>
                <p className="text-xs text-[#888888] font-light mt-1">This is what we'll measure your trades against</p>
              </div>

              <div className="space-y-5">
                {/* Strategy Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Primary Strategy Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Play className="h-4 w-4 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.strategyName}
                      onChange={(e) => updateField('strategyName', e.target.value)}
                      className="glass-input block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm font-light placeholder-[#666666]"
                      placeholder="e.g. London Breakout"
                    />
                  </div>
                </div>

                {/* Sessions */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Sessions Traded</label>
                  <div className="flex flex-wrap gap-2">
                    {SESSIONS.map((sess) => {
                      const isSelected = formData.sessions.includes(sess);
                      return (
                        <button
                          type="button"
                          key={sess}
                          onClick={() => toggleArrayItem('sessions', sess)}
                          className={`px-4 py-1.5 rounded-full text-xs font-light tracking-wide transition-all duration-300 border ${
                            isSelected
                              ? 'bg-[#C9A84C] text-[#1E1A0E] border-[#C9A84C] font-medium shadow-sm shadow-[#C9A84C]/20'
                              : 'bg-transparent border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-[#E8E8E8]'
                          }`}
                        >
                          {sess}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Timeframes */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Timeframes Used *</label>
                  <div className="flex flex-wrap gap-2">
                    {TIMEFRAMES.map((tf) => {
                      const isSelected = formData.timeframes.includes(tf);
                      return (
                        <button
                          type="button"
                          key={tf}
                          onClick={() => toggleArrayItem('timeframes', tf)}
                          className={`px-3 py-1.5 rounded-full text-xs font-light tracking-wide transition-all duration-300 border ${
                            isSelected
                              ? 'bg-[#C9A84C] text-[#1E1A0E] border-[#C9A84C] font-medium shadow-sm shadow-[#C9A84C]/20'
                              : 'bg-transparent border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-[#E8E8E8]'
                          }`}
                        >
                          {tf}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TRADING MODEL - RULES */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-lg font-light text-[#E8E8E8] tracking-wide">Set your discipline rules</h3>
                <p className="text-xs text-[#888888] font-light mt-1">Specify clear parameters to guide your system</p>
              </div>

              <div className="space-y-4">
                {/* Entry Rules textarea */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Entry Rules *</label>
                  <textarea
                    required
                    rows={2}
                    value={formData.entryRules}
                    onChange={(e) => updateField('entryRules', e.target.value)}
                    className="glass-input block w-full px-3 py-2 rounded-lg text-sm font-light placeholder-[#666666] resize-none"
                    placeholder="e.g. Liquidity sweep + M15 market structure shift + entry on displacement FVG"
                  />
                </div>

                {/* Exit Rules textarea */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Exit Rules *</label>
                  <textarea
                    required
                    rows={2}
                    value={formData.exitRules}
                    onChange={(e) => updateField('exitRules', e.target.value)}
                    className="glass-input block w-full px-3 py-2 rounded-lg text-sm font-light placeholder-[#666666] resize-none"
                    placeholder="e.g. Exit at 1:2 R:R minimum, move stop loss to break-even after price hits 1R"
                  />
                </div>

                {/* Risk Per Trade percentage */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase">Risk Per Trade (%)</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Settings className="h-4 w-4 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.riskPerTrade}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^[0-9]*\.?[0-9]*$/.test(val)) {
                          updateField('riskPerTrade', val);
                        }
                      }}
                      className="glass-input block w-full pl-10 pr-10 py-2.5 rounded-lg text-sm font-light placeholder-[#666666]"
                      placeholder="1.0"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-zinc-500 text-sm font-light">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY & CONFIRMATION */}
          {step === 4 && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <h3 className="text-lg font-light text-[#E8E8E8] tracking-wide">You're all set</h3>
                <p className="text-xs text-[#888888] font-light mt-1">Review your setup before entering your dashboard</p>
              </div>

              {/* Scrollable Summary Group */}
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                
                {/* Section Profile */}
                <div className="bg-[#141414]/50 border border-zinc-800/40 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-medium text-[#C9A84C] tracking-wide uppercase">Profile Details</h4>
                    <button
                      onClick={() => jumpToStep(1)}
                      className="text-[10px] text-[#888888] hover:text-[#C9A84C] transition-colors flex items-center space-x-1"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <div className="text-xs space-y-1 text-zinc-300 font-light">
                    <p><span className="text-zinc-500">Name:</span> {formData.fullName}</p>
                    <p className="capitalize">
                      <span className="text-zinc-500">Experience:</span> {formData.experience}
                    </p>
                    <p>
                      <span className="text-zinc-500">Starting Balance:</span>{' '}
                      ${formData.startingBalance !== null && formData.startingBalance !== undefined ? formData.startingBalance.toLocaleString() : '10,000'}
                    </p>
                    <p>
                      <span className="text-zinc-500">Preferred Pairs:</span>{' '}
                      {formData.preferredPairs.length > 0 ? formData.preferredPairs.join(', ') : 'None selected'}
                    </p>
                  </div>
                </div>

                {/* Section Model Basics */}
                <div className="bg-[#141414]/50 border border-zinc-800/40 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-medium text-[#C9A84C] tracking-wide uppercase">Trading Model</h4>
                    <button
                      onClick={() => jumpToStep(2)}
                      className="text-[10px] text-[#888888] hover:text-[#C9A84C] transition-colors flex items-center space-x-1"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <div className="text-xs space-y-1 text-zinc-300 font-light">
                    <p><span className="text-zinc-500">Strategy:</span> {formData.strategyName}</p>
                    <p>
                      <span className="text-zinc-500">Sessions:</span>{' '}
                      {formData.sessions.length > 0 ? formData.sessions.join(', ') : 'None selected'}
                    </p>
                    <p>
                      <span className="text-zinc-500">Timeframes:</span> {formData.timeframes.join(', ')}
                    </p>
                  </div>
                </div>

                {/* Section Rules */}
                <div className="bg-[#141414]/50 border border-zinc-800/40 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-medium text-[#C9A84C] tracking-wide uppercase">Rules & Risk</h4>
                    <button
                      onClick={() => jumpToStep(3)}
                      className="text-[10px] text-[#888888] hover:text-[#C9A84C] transition-colors flex items-center space-x-1"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <div className="text-xs space-y-2 text-zinc-300 font-light leading-relaxed">
                    <p>
                      <span className="text-zinc-500 block mb-0.5">Entry Rules:</span>
                      <span className="italic">"{formData.entryRules}"</span>
                    </p>
                    <p>
                      <span className="text-zinc-500 block mb-0.5">Exit Rules:</span>
                      <span className="italic">"{formData.exitRules}"</span>
                    </p>
                    <p>
                      <span className="text-zinc-500">Risk Limit:</span> {formData.riskPerTrade}% per trade
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Nav Bar */}
          <div className={`mt-8 flex items-center ${step === 4 ? 'flex-col' : 'justify-between'}`}>
            
            {step === 4 ? (
              /* Step 4: Full width CTA */
              <button
                type="button"
                onClick={handleNext}
                className="w-full bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] py-3 rounded-lg font-medium text-sm transition-all duration-300 flex items-center justify-center space-x-2 select-none shadow-md shadow-[#C9A84C]/10 hover:shadow-[#C9A84C]/25 hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                <span>Get Started</span>
                <Check className="h-4.5 w-4.5" />
              </button>
            ) : (
              /* Steps 1-3: Split Action Navigation buttons */
              <>
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-xs font-light text-zinc-500 hover:text-[#E8E8E8] transition-colors flex items-center space-x-1 focus:outline-none"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{step === 1 ? 'Back to Login' : 'Back'}</span>
                </button>

                <button
                  type="button"
                  disabled={!isStepValid()}
                  onClick={handleNext}
                  className="bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] px-6 py-2.5 rounded-lg font-medium text-xs transition-all duration-300 select-none shadow-md shadow-[#C9A84C]/10 hover:shadow-[#C9A84C]/25 disabled:opacity-30 disabled:pointer-events-none"
                >
                  Continue
                </button>
              </>
            )}
            
            {step === 4 && (
              <button
                type="button"
                onClick={handleBack}
                className="text-xs font-light text-zinc-500 hover:text-[#E8E8E8] transition-colors mt-4 focus:outline-none"
              >
                Go back to edit rules
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
