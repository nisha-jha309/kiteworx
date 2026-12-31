import { useState, useEffect, useCallback, useRef } from 'react';
import { X, Upload, Search, Loader2, Check, Image as ImageIcon } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { formatBytes } from '../../utils/mediaUrl';
import { useToast } from './Toast';

const FOLDERS = ['all', 'hero', 'about', 'workspaces', 'gallery', 'branding', 'general'];

export default function MediaPickerModal({ open, defaultFolder = 'general', selectedId = null, onSelect, onClose }) {
    const toast = useToast();
    const fileInputRef = useRef(null);
    const [tab, setTab] = useState('library');
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [folder, setFolder] = useState('all');
    const [search, setSearch] = useState('');
    const [picked, setPicked] = useState(null);

    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadFolder, setUploadFolder] = useState(defaultFolder);
    const [altText, setAltText] = useState('');
    const [replaceMode, setReplaceMode] = useState('new'); // 'new' | 'replace'

    const fetchMedia = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/media', {
                params: {
                    folder: folder === 'all' ? undefined : folder,
                    search: search.trim() || undefined,
                    limit: 36,
                },
            });
            setItems(res.data?.data || []);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not load media library.');
        } finally {
            setLoading(false);
        }
    }, [folder, search, toast]);

    useEffect(() => {
        if (open) {
            setUploadFolder(defaultFolder);
            setPicked(null);
            setTab('library');
            setReplaceMode('new');
            fetchMedia();
        }
    }, [open, defaultFolder, fetchMedia]);

    const handleUpload = async (file) => {
        if (!file) return;
        const isGlobalReplace = Boolean(selectedId && replaceMode === 'replace');
        const formData = new FormData();
        formData.append('image', file);
        if (!isGlobalReplace) {
            formData.append('folder', uploadFolder);
            formData.append('altText', altText);
        }

        setUploading(true);
        setProgress(0);
        try {
            const endpoint = isGlobalReplace
                ? `/admin/media/${selectedId}/replace`
                : '/admin/media/upload';
            const res = await adminApi.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (evt) => {
                    if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
                },
            });
            const uploaded = res.data?.data;
            if (isGlobalReplace) {
                toast.success('Image replaced everywhere it is used.');
                setItems((prev) => prev.map((it) => (it.id === uploaded.id ? uploaded : it)));
                onSelect(uploaded);
            } else {
                toast.success('Image uploaded & optimized to WebP.');
                setItems((prev) => [uploaded, ...prev]);
            }
            setAltText('');
            setPicked(uploaded);
            setTab('library');
        } catch (err) {
            toast.error(err.response?.data?.message || (isGlobalReplace ? 'Image replace failed.' : 'Image upload failed.'));
        } finally {
            setUploading(false);
            setProgress(0);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/65 backdrop-blur-xs p-4" onClick={onClose}>
            <div
                className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[88vh]"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Media Picker"
            >
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                    <div className="flex items-center gap-4">
                        <h3 className="text-lg font-bold text-navy">Media Library</h3>
                        <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setTab('library')}
                                className={`px-3 py-1 rounded-md transition cursor-pointer ${tab === 'library' ? 'bg-white text-navy shadow-xs' : 'text-slate-600'}`}
                            >
                                Choose Existing
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab('upload')}
                                className={`px-3 py-1 rounded-md transition cursor-pointer ${tab === 'upload' ? 'bg-white text-navy shadow-xs' : 'text-slate-600'}`}
                            >
                                Upload New
                            </button>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                        <X size={20} />
                    </button>
                </div>

                {tab === 'library' ? (
                    <>
                        <div className="px-5 pt-4 flex flex-wrap items-center gap-3">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search filename or alt text…"
                                    className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-orange focus:outline-none"
                                />
                            </div>
                            <select
                                value={folder}
                                onChange={(e) => setFolder(e.target.value)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize focus:border-orange focus:outline-none"
                            >
                                {FOLDERS.map((f) => (
                                    <option key={f} value={f}>{f === 'all' ? 'All Folders' : f}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5">
                            {loading ? (
                                <div className="flex justify-center py-14"><Loader2 className="animate-spin text-orange" size={28} /></div>
                            ) : items.length === 0 ? (
                                <div className="text-center py-14 text-slate-500">
                                    <ImageIcon className="mx-auto mb-2 text-slate-300" size={36} />
                                    <p className="text-sm">No images found. Upload one from your device.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {items.map((item) => {
                                        const isPicked = picked ? picked.id === item.id : selectedId === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => setPicked(item)}
                                                className={`group relative overflow-hidden rounded-xl border-2 text-left transition cursor-pointer ${
                                                    isPicked ? 'border-orange ring-2 ring-orange/20' : 'border-slate-200 hover:border-navy/40'
                                                }`}
                                            >
                                                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                                                    <img
                                                        src={resolveMediaUrl(item.variants?.thumb?.url || item.url)}
                                                        alt={item.altText || item.originalFilename}
                                                        className="w-full h-full object-cover"
                                                        loading="lazy"
                                                    />
                                                </div>
                                                {isPicked && (
                                                    <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-orange text-white flex items-center justify-center shadow">
                                                        <Check size={14} />
                                                    </span>
                                                )}
                                                <div className="p-2 bg-white">
                                                    <p className="text-xs font-semibold text-navy truncate">{item.originalFilename}</p>
                                                    <p className="text-[11px] text-slate-500">{item.width}×{item.height} · {formatBytes(item.sizeBytes)}</p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 p-6 overflow-y-auto space-y-4">
                        {selectedId && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                                <p className="text-xs font-bold text-navy">How should this upload apply?</p>
                                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="replaceMode"
                                        value="replace"
                                        checked={replaceMode === 'replace'}
                                        onChange={() => setReplaceMode('replace')}
                                        className="mt-0.5 accent-orange"
                                    />
                                    <span>
                                        <strong className="text-navy">Replace the current file everywhere</strong> — updates Media Library and every section, workspace, or gallery item using the old image, and deletes the old file.
                                    </span>
                                </label>
                                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="replaceMode"
                                        value="new"
                                        checked={replaceMode === 'new'}
                                        onChange={() => setReplaceMode('new')}
                                        className="mt-0.5 accent-orange"
                                    />
                                    <span>
                                        <strong className="text-navy">Upload as a separate new image</strong> — only changes this item; keeps the old image in Media Library and any other sections using it.
                                    </span>
                                </label>
                            </div>
                        )}
                        {(!selectedId || replaceMode === 'new') && (
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-navy mb-1">Folder</label>
                                    <select
                                        value={uploadFolder}
                                        onChange={(e) => setUploadFolder(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize"
                                    >
                                        {FOLDERS.filter((f) => f !== 'all').map((f) => (
                                            <option key={f} value={f}>{f}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-navy mb-1">Alt Text (accessibility & SEO)</label>
                                    <input
                                        type="text"
                                        value={altText}
                                        onChange={(e) => setAltText(e.target.value)}
                                        placeholder="Describe what is shown in the photo"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        <label
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                handleUpload(e.dataTransfer.files?.[0]);
                            }}
                            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-14 px-6 text-center hover:border-orange transition cursor-pointer"
                        >
                            <Upload size={32} className="text-orange mb-3" />
                            <p className="text-sm font-semibold text-navy">Click to choose an image or drag & drop here</p>
                            <p className="text-xs text-slate-500 mt-1">JPEG, PNG, or WebP up to 10 MB — automatically converted to optimized WebP sizes.</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploading}
                                onChange={(e) => handleUpload(e.target.files?.[0])}
                            />
                        </label>

                        {uploading && (
                            <div className="space-y-1.5">
                                <div className="flex justify-between text-xs font-semibold text-navy">
                                    <span>Uploading & optimizing…</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                                    <div className="h-full bg-orange transition-all" style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={!picked}
                        onClick={() => {
                            if (picked) onSelect(picked);
                            onClose();
                        }}
                        className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover disabled:opacity-50 cursor-pointer"
                    >
                        Use Selected Image
                    </button>
                </div>
            </div>
        </div>
    );
}
