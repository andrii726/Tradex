import { useEffect, useState } from 'react';
import { X, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ToastCardProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

export const ToastCard = ({ toast, onRemove }: ToastCardProps) => {
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsDismissing(true);
    setTimeout(() => {
      onRemove(toast.id);
    }, 250); // Matches the toast-slide-out CSS transition time
  };

  return (
    <div
      className={`w-76 glass-panel border border-[#C9A84C]/25 rounded-xl p-3.5 shadow-2xl flex items-start space-x-3 pointer-events-auto bg-[#0A0A0A]/95 ${
        isDismissing ? 'animate-toast-out' : 'animate-toast-in'
      }`}
    >
      {toast.type === 'success' && (
        <CheckCircle className="h-4.5 w-4.5 text-[#C9A84C] shrink-0 mt-0.5" />
      )}
      {toast.type === 'info' && (
        <Info className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />
      )}
      {toast.type === 'error' && (
        <AlertTriangle className="h-4.5 w-4.5 text-red-400 shrink-0 mt-0.5" />
      )}
      
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-zinc-300 leading-normal font-light tracking-wide break-words">
          {toast.message}
        </p>
      </div>

      <button
        onClick={handleDismiss}
        className="text-zinc-600 hover:text-zinc-400 transition-colors focus:outline-none shrink-0 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export const ToastContainer = ({ toasts, onRemove }: ToastContainerProps) => {
  return (
    <div className="fixed top-5 right-5 z-[100] space-y-3 pointer-events-none flex flex-col items-end">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};
