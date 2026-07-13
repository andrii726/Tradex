import type { ReactNode } from 'react';

interface AuthCardProps {
  children: ReactNode;
}

export const AuthCard = ({ children }: AuthCardProps) => {
  return (
    <div className="w-full max-w-[450px] mx-auto px-4">
      <div className="glass-panel rounded-2xl p-8 md:p-10 transition-all duration-500 ease-out select-none">
        {/* Logo / Wordmark Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <h1 className="text-2xl md:text-3xl font-light tracking-[0.2em] text-[#C9A84C] uppercase select-none">
            Tradex <span className="font-semibold text-[#E8E8E8]">Journal</span>
          </h1>
          <p className="text-[10px] tracking-[0.4em] text-[#888888] uppercase mt-2 select-none">
            Premium Forex Analytics
          </p>
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/40 to-transparent mt-4" />
        </div>

        {/* Form Content Area */}
        <div className="relative overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};
