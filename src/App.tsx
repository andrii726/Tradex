import { useState, useEffect } from 'react';
import { ThreeDObject } from './components/ThreeDObject';
import { AuthCard } from './components/AuthCard';
import { LoginForm } from './components/LoginForm';
import { SignUpForm } from './components/SignUpForm';
import { ForgotPasswordForm } from './components/ForgotPasswordForm';
import { OnboardingFlow } from './components/OnboardingFlow';
import type { OnboardingData } from './components/OnboardingFlow';
import { DashboardScreen } from './components/DashboardScreen';
import { supabase } from './lib/supabaseClient';

function App() {
  const [activeScreen, setActiveScreen] = useState<'login' | 'signup' | 'forgot' | 'onboarding' | 'dashboard'>('login');
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);

  // Dynamic Theme Effect
  useEffect(() => {
    const theme = onboardingData?.theme || 'midnight-gold';
    
    // Remove other theme classes
    document.body.classList.remove('theme-midnight-gold', 'theme-cyberpunk-mint', 'theme-classic-steel');
    
    // Add current theme class
    document.body.classList.add(`theme-${theme}`);
  }, [onboardingData?.theme]);

  // Handle Supabase auth state listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setActiveScreen('login');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setOnboardingData(null);
        setActiveScreen('login');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const email = user?.email || '';

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error('Error fetching profile:', error);
        setActiveScreen('onboarding');
        return;
      }
      
      if (data) {
        const profile: OnboardingData = {
          fullName: data.full_name || '',
          experience: data.experience || '',
          preferredPairs: data.preferred_pairs || [],
          strategyName: data.strategy_name || '',
          sessions: data.sessions || [],
          timeframes: data.timeframes || [],
          entryRules: data.entry_rules || '',
          exitRules: data.exit_rules || '',
          riskPerTrade: data.risk_per_trade || '1.0',
          avatar: data.avatar || '',
          notifyBreaches: data.notify_breaches,
          weeklyReport: data.weekly_report,
          dailyReminder: data.daily_reminder,
          marketingUpdates: data.marketing_updates,
          theme: data.theme || 'midnight-gold',
          email: email,
          startingBalance: data.starting_balance !== null && data.starting_balance !== undefined ? Number(data.starting_balance) : null,
        };
        setOnboardingData(profile);
        
        if (profile.fullName && profile.strategyName) {
          setActiveScreen('dashboard');
        } else {
          setActiveScreen('onboarding');
        }
      } else {
        setActiveScreen('onboarding');
      }
    } catch (err) {
      console.error('Catch error fetching profile:', err);
    }
  };

  const handleNavigate = (screen: 'login' | 'signup' | 'forgot') => {
    setActiveScreen(screen);
  };

  const handleAuthSuccess = () => {
    // Fallback: profile fetching useEffect handles screen routing
  };

  const handleOnboardingComplete = async (data: OnboardingData) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const completeData: OnboardingData = {
      ...data,
      notifyBreaches: true,
      weeklyReport: true,
      dailyReminder: false,
      marketingUpdates: false,
      theme: 'midnight-gold'
    };

    // Save profile details to database
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: completeData.fullName,
        experience: completeData.experience,
        preferred_pairs: completeData.preferredPairs,
        strategy_name: completeData.strategyName,
        sessions: completeData.sessions,
        timeframes: completeData.timeframes,
        entry_rules: completeData.entryRules,
        exit_rules: completeData.exitRules,
        risk_per_trade: completeData.riskPerTrade,
        notify_breaches: completeData.notifyBreaches,
        weekly_report: completeData.weeklyReport,
        daily_reminder: completeData.dailyReminder,
        marketing_updates: completeData.marketingUpdates,
        theme: completeData.theme,
        starting_balance: completeData.startingBalance
      })
      .eq('id', user.id);

    if (error) {
      console.error('Error saving onboarding data:', error);
      alert('Error saving onboarding info: ' + error.message);
      return;
    }

    // Insert corresponding row in strategies table with id: 'smc'
    const { error: strategyError } = await supabase
      .from('strategies')
      .upsert({
        id: 'smc',
        user_id: user.id,
        name: completeData.strategyName,
        sessions: completeData.sessions,
        timeframes: completeData.timeframes,
        entry_rules: completeData.entryRules,
        exit_rules: completeData.exitRules,
        risk_per_trade: completeData.riskPerTrade,
        is_original: true
      });

    if (strategyError) {
      console.error('Error saving onboarding strategy:', strategyError);
      alert('Error saving onboarding strategy: ' + strategyError.message);
      return;
    }

    // Insert corresponding row in accounts table as their initial active account
    const { error: accountError } = await supabase
      .from('accounts')
      .upsert({
        id: 'default-acc',
        user_id: user.id,
        name: 'Default Account',
        account_type: 'Live',
        starting_balance: Number(completeData.startingBalance) || 10000,
        is_active: true
      });

    if (accountError) {
      console.error('Error saving onboarding default account:', accountError);
      alert('Error saving onboarding default account: ' + accountError.message);
      return;
    }

    setOnboardingData(completeData);
    setActiveScreen('dashboard');
  };

  const handleUpdateProfile = async (updatedFields: Partial<OnboardingData>) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const dbFields: any = {};
    if (updatedFields.fullName !== undefined) dbFields.full_name = updatedFields.fullName;
    if (updatedFields.experience !== undefined) dbFields.experience = updatedFields.experience;
    if (updatedFields.preferredPairs !== undefined) dbFields.preferred_pairs = updatedFields.preferredPairs;
    if (updatedFields.strategyName !== undefined) dbFields.strategy_name = updatedFields.strategyName;
    if (updatedFields.sessions !== undefined) dbFields.sessions = updatedFields.sessions;
    if (updatedFields.timeframes !== undefined) dbFields.timeframes = updatedFields.timeframes;
    if (updatedFields.entryRules !== undefined) dbFields.entry_rules = updatedFields.entryRules;
    if (updatedFields.exitRules !== undefined) dbFields.exit_rules = updatedFields.exitRules;
    if (updatedFields.riskPerTrade !== undefined) dbFields.risk_per_trade = updatedFields.riskPerTrade;
    if (updatedFields.avatar !== undefined) dbFields.avatar = updatedFields.avatar;
    if (updatedFields.notifyBreaches !== undefined) dbFields.notify_breaches = updatedFields.notifyBreaches;
    if (updatedFields.weeklyReport !== undefined) dbFields.weekly_report = updatedFields.weeklyReport;
    if (updatedFields.dailyReminder !== undefined) dbFields.daily_reminder = updatedFields.dailyReminder;
    if (updatedFields.marketingUpdates !== undefined) dbFields.marketing_updates = updatedFields.marketingUpdates;
    if (updatedFields.theme !== undefined) dbFields.theme = updatedFields.theme;
    if (updatedFields.startingBalance !== undefined) dbFields.starting_balance = updatedFields.startingBalance;

    const { error } = await supabase
      .from('profiles')
      .update(dbFields)
      .eq('id', user.id);

    if (error) {
      console.error('Error updating profile in Supabase:', error);
      return;
    }

    setOnboardingData(prev => {
      if (!prev) return null;
      return { ...prev, ...updatedFields };
    });
  };

  const handleDeleteAccount = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id);

    if (error) {
      console.error('Error deleting profile:', error);
    }
    
    await supabase.auth.signOut();
    setOnboardingData(null);
    setActiveScreen('login');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setOnboardingData(null);
    setActiveScreen('login');
  };

  // Onboarding Routing
  if (activeScreen === 'onboarding') {
    return (
      <OnboardingFlow
        onComplete={handleOnboardingComplete}
        onLogout={handleLogout}
      />
    );
  }

  // Dashboard Routing
  if (activeScreen === 'dashboard') {
    return (
      <DashboardScreen
        userProfile={onboardingData}
        onUpdateProfile={handleUpdateProfile}
        onDeleteAccount={handleDeleteAccount}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen bg-[#0A0A0A] overflow-x-hidden font-sans relative">
      {/* Decorative side line dividing panels on desktop */}
      <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-[1px] bg-gradient-to-b from-transparent via-[#C9A84C]/10 to-transparent z-10" />

      {/* Left Side: 3D Polyhedron Animation (Hidden on Mobile) */}
      <div className="hidden md:flex flex-col justify-center items-center relative bg-[#060606] overflow-hidden select-none">
        {/* Subtle decorative grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(201,168,76,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(201,168,76,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

        {/* Top-Left Info Text */}
        <div className="absolute top-10 left-10 text-left">
          <p className="text-[10px] tracking-[0.4em] text-[#C9A84C] font-semibold uppercase">TRADEX ENGINE v1.0</p>
          <p className="text-[9px] tracking-[0.2em] text-[#555555] uppercase mt-1">Status: SECURE / ENCRYPTED</p>
        </div>

        <ThreeDObject />

        {/* Bottom Info Text */}
        <div className="absolute bottom-10 text-center px-6">
          <p className="text-[10px] tracking-[0.25em] text-[#888888] uppercase font-light">
            Empowering Forex Disciplined Habits
          </p>
          <p className="text-[9px] text-[#444444] tracking-wide mt-1.5">
            &copy; {new Date().getFullYear()} Tradex Journal. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Side: Auth Forms */}
      <div className="flex flex-col justify-center items-center min-h-screen relative py-6 md:py-0 px-4 bg-[#0A0A0A] overflow-hidden">
        {/* Background ambient lighting glow */}
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-radial from-[#C9A84C]/3 to-transparent blur-3xl pointer-events-none" />

        <AuthCard>
          <LoginForm
            isVisible={activeScreen === 'login'}
            onNavigate={handleNavigate}
            onAuthSuccess={handleAuthSuccess}
          />
          <SignUpForm
            isVisible={activeScreen === 'signup'}
            onNavigate={handleNavigate}
            onAuthSuccess={handleAuthSuccess}
          />
          <ForgotPasswordForm
            isVisible={activeScreen === 'forgot'}
            onNavigate={handleNavigate}
          />
        </AuthCard>
      </div>
    </div>
  );
}

export default App;
