import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface LoginFormProps {
  onNavigate: (screen: 'login' | 'signup' | 'forgot') => void;
  isVisible: boolean;
  onAuthSuccess: () => void;
}

export const LoginForm = ({ onNavigate, isVisible, onAuthSuccess }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      // Log full error for debugging (safe in dev; remove in production)
      console.error('Supabase signIn error:', error);
      setErrorMsg(error.message || 'Sign in failed');
      setIsSubmitting(false);
    } else {
      console.debug('Sign in succeeded for', email);
      setIsSubmitting(false);
      onAuthSuccess();
    }
  };

  return (
    <div className={`transition-all duration-300 ${isVisible ? 'fade-enter-active' : 'fade-exit-active absolute inset-0 pointer-events-none'}`}>
      <div className="space-y-1 mb-6 text-center">
        <h2 className="text-xl font-light text-[#E8E8E8] tracking-wider">Welcome Back</h2>
        <p className="text-xs text-[#888888] font-light">Access your Forex trading performance dashboard</p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 text-xs text-center font-light leading-relaxed select-none">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase select-none">
            Email Address
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-4.5 w-4.5 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input block w-full pl-10 pr-3 py-3 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
              placeholder="e.g. trader@tradex.com"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase select-none">
            Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-4.5 w-4.5 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input block w-full pl-10 pr-10 py-3 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
              placeholder="••••••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-[#C9A84C] transition-colors focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4.5 w-4.5" />
              ) : (
                <Eye className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
          <div className="flex justify-end pt-0.5">
            <button
              type="button"
              onClick={() => onNavigate('forgot')}
              className="text-xs font-light text-[#C9A84C] hover:text-[#DFBE64] transition-colors tracking-wide focus:outline-none"
            >
              Forgot password?
            </button>
          </div>
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] py-3 rounded-lg font-medium text-sm transition-all duration-300 select-none shadow-md shadow-[#C9A84C]/10 hover:shadow-[#C9A84C]/25 hover:translate-y-[-1px] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-[#1E1A0E] border-t-transparent rounded-full animate-spin" />
              <span>Verifying credentials...</span>
            </div>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Navigation Footer */}
      <div className="mt-8 text-center">
        <p className="text-xs text-[#888888] font-light select-none">
          Don't have an account?{' '}
          <button
            onClick={() => onNavigate('signup')}
            className="font-medium text-[#C9A84C] hover:text-[#DFBE64] transition-colors focus:outline-none"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
};
