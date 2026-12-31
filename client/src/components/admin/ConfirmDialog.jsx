import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
    open,
    title = 'Are you sure?',
    message = 'This action cannot be undone.',
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    loading = false,
    danger = true,
    onConfirm,
    onCancel,
}) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/60 backdrop-blur-xs p-4"
            onClick={onCancel}
        >
            <div
                className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-6"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className={`p-2.5 rounded-xl ${danger ? 'bg-red-50 text-red-600' : 'bg-orange/10 text-orange'}`}>
                            <AlertTriangle size={20} />
                        </span>
                        <h3 id="confirm-title" className="text-lg font-bold text-navy">
                            {title}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{message}</p>

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 cursor-pointer ${
                            danger ? 'bg-red-600 hover:bg-red-700' : 'bg-orange hover:bg-orange-hover'
                        }`}
                    >
                        {loading ? 'Processing…' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
