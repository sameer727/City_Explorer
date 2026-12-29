import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    bar: 'bg-forest',
    icon: CheckCircle2,
    iconColor: 'text-forest dark:text-sage'
  },
  error: {
    bar: 'bg-clay-deep',
    icon: AlertCircle,
    iconColor: 'text-clay-deep dark:text-clay'
  },
  info: {
    bar: 'bg-mustard',
    icon: Info,
    iconColor: 'text-mustard-deep dark:text-mustard'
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
      className="pointer-events-auto flex items-center gap-3 rounded-[14px] border border-sand bg-white px-4 py-3 shadow-elevated dark:border-night-border dark:bg-night-elevated"
    >
      <Icon className={`h-4 w-4 shrink-0 ${variant.iconColor}`} />
      <p className="flex-1 text-left text-sm font-medium text-ink dark:text-night-text">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-ink-muted hover:bg-sand-soft hover:text-ink dark:text-night-muted dark:hover:bg-night-surface"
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
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2"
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
