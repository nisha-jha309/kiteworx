import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const show = useCallback((message, type = 'success') => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
        setTimeout(() => dismiss(id), 4200);
    }, [dismiss]);

    const toast = useMemo(
        () => ({
            success: (msg) => show(msg, 'success'),
            error: (msg) => show(msg, 'error'),
            info: (msg) => show(msg, 'info'),
        }),
        [show]
    );

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0">
                {toasts.map((t) => {
                    const Icon = t.type === 'error' ? AlertCircle : t.type === 'info' ? Info : CheckCircle2;
                    const styles =
                        t.type === 'error'
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : t.type === 'info'
                                ? 'bg-navy text-white border-navy-dark'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-900';
                    return (
                        <div
                            key={t.id}
                            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg text-sm font-medium ${styles}`}
                        >
                            <Icon size={18} className="shrink-0 mt-0.5" />
                            <span className="flex-1">{t.message}</span>
                            <button type="button" onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100">
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);
