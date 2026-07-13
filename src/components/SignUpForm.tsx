import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface SignUpFormProps {
  onNavigate: (screen: 'login' | 'signup' | 'forgot') => void;
  isVisible: boolean;
  onAuthSuccess: () => void;
}

export const SignUpForm = ({ onNavigate, isVisible, onAuthSuccess }: SignUpFormProps) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    });

    if (error) {
      console.error('Supabase signUp error:', error);
      setErrorMsg(error.message || 'Sign up failed');
      setIsSubmitting(false);
    } else {
      console.debug('Sign up succeeded for', email);
      setIsSubmitting(false);
      onAuthSuccess();
    }
  };

  return (
    <div className={`transition-all duration-300 ${isVisible ? 'fade-enter-active' : 'fade-exit-active absolute inset-0 pointer-events-none'}`}>
      <div className="space-y-1 mb-6 text-center">
        <h2 className="text-xl font-light text-[#E8E8E8] tracking-wider">Create Account</h2>
        <p className="text-xs text-[#888888] font-light">Join the premium Forex journal workspace</p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 text-xs text-center font-light leading-relaxed select-none">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase select-none">
            Full Name
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4.5 w-4.5 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
            </div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
              placeholder="e.g. John Doe"
            />
          </div>
        </div>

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
              className="glass-input block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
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
              className="glass-input block w-full pl-10 pr-10 py-2.5 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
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
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#888888] tracking-wide uppercase select-none">
            Confirm Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-4.5 w-4.5 text-zinc-500 group-focus-within:text-[#C9A84C] transition-colors duration-300" />
            </div>
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass-input block w-full pl-10 pr-10 py-2.5 rounded-lg text-sm transition-all placeholder-[#666666] font-light"
              placeholder="••••••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-[#C9A84C] transition-colors focus:outline-none"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4.5 w-4.5" />
              ) : (
                <Eye className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] py-3 rounded-lg font-medium text-sm transition-all duration-300 select-none shadow-md shadow-[#C9A84C]/10 hover:shadow-[#C9A84C]/25 hover:translate-y-[-1px] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none mt-6"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-[#1E1A0E] border-t-transparent rounded-full animate-spin" />
              <span>Generating account...</span>
            </div>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      {/* Navigation Footer */}
      <div className="mt-6 text-center">
        <p className="text-xs text-[#888888] font-light select-none">
          Already have an account?{' '}
          <button
            onClick={() => onNavigate('login')}
            className="font-medium text-[#C9A84C] hover:text-[#DFBE64] transition-colors focus:outline-none"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};
