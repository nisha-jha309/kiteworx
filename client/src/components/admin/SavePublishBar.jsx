import { Eye, Save, UploadCloud, Loader2 } from 'lucide-react';

export default function SavePublishBar({
    hasUnpublishedChanges = false,
    saving = false,
    publishing = false,
    previewing = false,
    onSaveDraft,
    onPublish,
    onPreview,
    className = '',
}) {
    return (
        <div
            className={`sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-5 py-3.5 shadow-lg ${className}`}
        >
            <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${
                        hasUnpublishedChanges
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${
                            hasUnpublishedChanges ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                    />
                    {hasUnpublishedChanges ? 'Unpublished draft changes' : 'Synced with live site'}
                </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {onPreview && (
                    <button
                        type="button"
                        onClick={onPreview}
                        disabled={previewing}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-navy hover:bg-slate-50 transition disabled:opacity-60 cursor-pointer"
                    >
                        {previewing ? <Loader2 size={15} className="animate-spin" /> : <Eye size={15} />}
                        Preview Draft
                    </button>
                )}

                {onSaveDraft && (
                    <button
                        type="button"
                        onClick={onSaveDraft}
                        disabled={saving || publishing}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-navy-dark transition disabled:opacity-60 cursor-pointer"
                    >
                        {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                        Save Draft
                    </button>
                )}

                {onPublish && (
                    <button
                        type="button"
                        onClick={onPublish}
                        disabled={publishing || saving}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-orange-hover transition disabled:opacity-60 cursor-pointer"
                    >
                        {publishing ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
                        Publish Live
                    </button>
                )}
            </div>
        </div>
    );
}
