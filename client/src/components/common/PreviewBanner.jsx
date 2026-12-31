import { Eye, X } from 'lucide-react';

export default function PreviewBanner() {
    const closePreview = () => {
        const url = new URL(window.location.href);
        url.searchParams.delete('previewToken');
        window.location.href = url.toString();
    };

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full bg-navy-dark/95 text-white px-5 py-2.5 shadow-2xl border border-orange/50 text-xs sm:text-sm font-medium backdrop-blur">
            <Eye size={16} className="text-orange shrink-0" />
            <span>Draft Preview Mode — Not visible to the public</span>
            <button
                type="button"
                onClick={closePreview}
                className="ml-1 p-1 rounded-full hover:bg-white/15 cursor-pointer"
                aria-label="Exit preview"
            >
                <X size={15} />
            </button>
        </div>
    );
}
