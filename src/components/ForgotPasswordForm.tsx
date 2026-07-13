import { useState } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface ForgotPasswordFormProps {
  onNavigate: (screen: 'login' | 'signup' | 'forgot') => void;
  isVisible: boolean;
}

export const ForgotPasswordForm = ({ onNavigate, isVisible }: ForgotPasswordFormProps) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    if (error) {
      setErrorMsg(error.message);
      setIsSubmitting(false);
    } else {
      setSuccessMsg(`Reset instructions sent to ${email}!`);
      setIsSubmitting(false);
      setTimeout(() => {
        onNavigate('login');
      }, 2500);
    }
  };

  return (
    <div className={`transition-all duration-300 ${isVisible ? 'fade-enter-active' : 'fade-exit-active absolute inset-0 pointer-events-none'}`}>
      <div className="space-y-1 mb-6 text-center">
        <h2 className="text-xl font-light text-[#E8E8E8] tracking-wider">Reset Password</h2>
        <p className="text-xs text-[#888888] font-light">We will send you instructions to reset your password</p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 text-xs text-center font-light leading-relaxed select-none">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/25 text-[#C9A84C] text-xs text-center font-light leading-relaxed select-none">
          {successMsg}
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

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#C9A84C] hover:bg-[#DFBE64] text-[#1E1A0E] py-3 rounded-lg font-medium text-sm transition-all duration-300 select-none shadow-md shadow-[#C9A84C]/10 hover:shadow-[#C9A84C]/25 hover:translate-y-[-1px] active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-[#1E1A0E] border-t-transparent rounded-full animate-spin" />
              <span>Sending instructions...</span>
            </div>
          ) : (
            'Send Reset Link'
          )}
        </button>
      </form>

      {/* Navigation Footer */}
      <div className="mt-8 text-center">
        <button
          onClick={() => onNavigate('login')}
          className="inline-flex items-center space-x-2 text-xs font-medium text-[#C9A84C] hover:text-[#DFBE64] transition-colors focus:outline-none"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </div>
  );
};
