import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    bg: 'bg-cartoon-mintSoft dark:bg-emerald-950/90',
    border: 'border-[#1E1B4B]',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400'
  },
  error: {
    bg: 'bg-rose-100 dark:bg-rose-950/90',
    border: 'border-[#1E1B4B]',
    icon: AlertCircle,
    iconColor: 'text-rose-600 dark:text-rose-400'
  },
  info: {
    bg: 'bg-cartoon-yellowSoft dark:bg-amber-950/90',
    border: 'border-[#1E1B4B]',
    icon: Info,
    iconColor: 'text-amber-600 dark:text-amber-400'
  }
};

function ToastItem({ toast, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef(null);
  const remainingRef = useRef(toast.duration || 3600);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (hovered) {
      remainingRef.current -= Date.now() - startRef.current;
      clearTimeout(timerRef.current);
      return;
    }

    startRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss(toast.id);
    }, Math.max(400, remainingRef.current));

    return () => clearTimeout(timerRef.current);
  }, [hovered, onDismiss, toast.id]);

  const variant = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
  const Icon = variant.icon;

  return (
    <div
      role="status"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`pointer-events-auto flex items-center gap-3 rounded-2xl border-3 ${variant.border} ${variant.bg} px-4 py-3 shadow-claySm transition-transform duration-300 ease-out`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${variant.iconColor}`} />
      <p className="font-display text-xs font-black text-[#1E1B4B] dark:text-white flex-1 text-left">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded-full p-1 text-[#1E1B4B]/70 hover:bg-black/10 dark:text-white/70"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3600) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, duration }]);
    return id;
  }, []);

  const toast = {
    success: (msg, duration) => showToast(msg, 'success', duration),
    error: (msg, duration) => showToast(msg, 'error', duration),
    info: (msg, duration) => showToast(msg, 'info', duration)
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
