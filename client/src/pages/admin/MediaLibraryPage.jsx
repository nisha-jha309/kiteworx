import { useState, useEffect, useCallback, useRef } from 'react';
import { Upload, Search, Loader2, Trash2, RefreshCw, X, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { formatBytes } from '../../utils/mediaUrl';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const FOLDERS = ['all', 'hero', 'about', 'workspaces', 'gallery', 'branding', 'general'];

export default function MediaLibraryPage() {
    const toast = useToast();
    const uploadRef = useRef(null);
    const replaceRef = useRef(null);

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [storage, setStorage] = useState({ totalFiles: 0, totalBytes: 0 });
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [folder, setFolder] = useState('all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('newest');
    const [page, setPage] = useState(1);

    const [uploadFolder, setUploadFolder] = useState('gallery');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    const [selected, setSelected] = useState(null);
    const [editAlt, setEditAlt] = useState('');
    const [editCaption, setEditCaption] = useState('');
    const [editFolder, setEditFolder] = useState('general');
    const [references, setReferences] = useState([]);
    const [loadingRefs, setLoadingRefs] = useState(false);
    const [savingMeta, setSavingMeta] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/media', {
                params: {
                    folder: folder === 'all' ? undefined : folder,
                    search: search.trim() || undefined,
                    sort,
                    page,
                    limit: 20,
                },
            });
            setItems(res.data?.data || []);
            setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
            setStorage(res.data?.storage || { totalFiles: 0, totalBytes: 0 });
        } catch {
            toast.error('Could not load media library.');
        } finally {
            setLoading(false);
        }
    }, [folder, search, sort, page, toast]);

    useEffect(() => { load(); }, [load]);

    const handleUpload = async (file) => {
        if (!file) return;
        const fd = new FormData();
        fd.append('image', file);
        fd.append('folder', uploadFolder);
        setUploading(true);
        setProgress(0);
        try {
            await adminApi.post('/admin/media/upload', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded * 100) / e.total)),
            });
            toast.success('Image uploaded & converted to WebP variants.');
            setPage(1);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed.');
        } finally {
            setUploading(false);
            setProgress(0);
            if (uploadRef.current) uploadRef.current.value = '';
        }
    };

    const openInspector = async (item) => {
        setSelected(item);
        setEditAlt(item.altText || '');
        setEditCaption(item.caption || '');
        setEditFolder(item.folder || 'general');
        setReferences([]);
        setLoadingRefs(true);
        try {
            const res = await adminApi.get(`/admin/media/${item.id}/references`);
            setReferences(res.data?.data?.references || []);
        } catch {
            setReferences([]);
        } finally {
            setLoadingRefs(false);
        }
    };

    const saveMeta = async () => {
        if (!selected) return;
        setSavingMeta(true);
        try {
            const res = await adminApi.put(`/admin/media/${selected.id}`, {
                altText: editAlt,
                caption: editCaption,
                folder: editFolder,
            });
            setSelected(res.data.data);
            toast.success('Metadata saved.');
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed.');
        } finally {
            setSavingMeta(false);
        }
    };

    const handleReplace = async (file) => {
        if (!file || !selected) return;
        const fd = new FormData();
        fd.append('image', file);
        setUploading(true);
        setProgress(0);
        try {
            const res = await adminApi.post(`/admin/media/${selected.id}/replace`, fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded * 100) / e.total)),
            });
            setSelected(res.data.data);
            toast.success('Image replaced everywhere it is used!');
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Replace failed.');
        } finally {
            setUploading(false);
            setProgress(0);
            if (replaceRef.current) replaceRef.current.value = '';
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const shouldForce = Boolean(deleteTarget.references?.length > 0);
        setDeleting(true);
        try {
            const res = await adminApi.delete(`/admin/media/${deleteTarget.item.id}`, {
                params: shouldForce ? { force: 'true' } : undefined,
            });
            toast.success(res.data?.message || 'Image deleted permanently.');
            if (selected?.id === deleteTarget.item.id) setSelected(null);
            setDeleteTarget(null);
            load();
        } catch (err) {
            const refs = err.response?.data?.details;
            if (err.response?.status === 409 && refs?.length) {
                // Re-show confirmation dialog with up-to-date references so user can confirm force delete
                setReferences(refs);
                setDeleteTarget({ item: deleteTarget.item, references: refs });
            } else {
                toast.error(err.response?.data?.message || 'Could not delete image.');
                setDeleteTarget(null);
            }
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-navy">Media Library</h1>
                    <p className="text-sm text-slate-500">
                        {storage.totalFiles} image(s) stored on persistent server disk · {formatBytes(storage.totalBytes)} total (all WebP variants)
                    </p>
                </div>
            </div>

            {/* Drag & Drop Upload Box */}
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <span className="p-3 rounded-xl bg-orange/10 text-orange shrink-0"><Upload size={22} /></span>
                    <div>
                        <p className="text-sm font-bold text-navy">Upload New Image</p>
                        <p className="text-xs text-slate-500">JPEG, PNG, or WebP (max 10 MB). Stored locally on your backend disk as optimized WebP variants.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <select value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold capitalize">
                        {FOLDERS.filter((f) => f !== 'all').map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                    <label className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                        {uploading ? `Uploading ${progress}%` : 'Choose File'}
                        <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0])} />
                    </label>
                </div>
            </div>

            {uploading && (
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-orange transition-all" style={{ width: `${progress}%` }} />
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search filename or alt text…" className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm" />
                </div>
                <select value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize">
                    {FOLDERS.map((f) => <option key={f} value={f}>{f === 'all' ? 'All Folders' : f}</option>)}
                </select>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="size_desc">Largest</option>
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 py-16 text-center text-sm text-slate-500">No images uploaded in this filter yet.</div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    {items.map((item) => (
                        <button key={item.id} type="button" onClick={() => openInspector(item)} className="group rounded-xl border border-slate-200 bg-white overflow-hidden text-left hover:border-orange transition cursor-pointer">
                            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                                <img src={resolveMediaUrl(item.variants?.thumb?.url || item.url)} alt={item.altText || item.originalFilename} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" loading="lazy" />
                            </div>
                            <div className="p-2.5">
                                <p className="text-xs font-semibold text-navy truncate">{item.originalFilename}</p>
                                <p className="text-[11px] text-slate-500 capitalize">{item.folder} · {formatBytes(item.sizeBytes)}</p>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Page {pagination.page} of {pagination.totalPages}</span>
                    <div className="flex gap-2">
                        <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer"><ChevronLeft size={14} /> Prev</button>
                        <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer">Next <ChevronRight size={14} /></button>
                    </div>
                </div>
            )}

            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-end bg-navy-dark/55" onClick={() => setSelected(null)}>
                    <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 overflow-y-auto space-y-5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">Image Details</h2>
                            <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X size={20} /></button>
                        </div>

                        <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                            <img src={resolveMediaUrl(selected.url)} alt={selected.altText} className="w-full max-h-60 object-contain" />
                        </div>

                        <div className="text-xs text-slate-600 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
                            <div><span className="text-slate-400">Dimensions:</span> <strong>{selected.width}×{selected.height}</strong></div>
                            <div><span className="text-slate-400">WebP LG:</span> <strong>{formatBytes(selected.sizeBytes)}</strong></div>
                            <div><span className="text-slate-400">WebP MD:</span> <strong>{formatBytes(selected.variants?.md?.sizeBytes)}</strong></div>
                            <div><span className="text-slate-400">Thumb:</span> <strong>{formatBytes(selected.variants?.thumb?.sizeBytes)}</strong></div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-navy mb-1">Alt Text</label>
                                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={editAlt} onChange={(e) => setEditAlt(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-navy mb-1">Caption</label>
                                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={editCaption} onChange={(e) => setEditCaption(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-navy mb-1">Folder</label>
                                <select value={editFolder} onChange={(e) => setEditFolder(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize">
                                    {FOLDERS.filter((f) => f !== 'all').map((f) => <option key={f} value={f}>{f}</option>)}
                                </select>
                            </div>
                            <button type="button" onClick={saveMeta} disabled={savingMeta} className="w-full rounded-lg bg-navy py-2 text-sm font-semibold text-white hover:bg-navy-dark cursor-pointer">
                                {savingMeta ? 'Saving…' : 'Save Details'}
                            </button>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                            <p className="text-xs font-bold text-navy">Usage References ({references.length})</p>
                            {references.length === 0 ? (
                                <p className="text-xs text-emerald-700">Not currently referenced — safe to delete.</p>
                            ) : (
                                <ul className="space-y-1 text-xs text-amber-800">
                                    {references.map((r, i) => (
                                        <li key={i} className="flex items-center gap-1.5"><AlertTriangle size={12} className="shrink-0" /> {r.label}</li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-slate-200">
                            <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-navy hover:bg-slate-50 cursor-pointer">
                                <RefreshCw size={15} /> Replace File
                                <input ref={replaceRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleReplace(e.target.files?.[0])} />
                            </label>
                            <button
                                type="button"
                                onClick={() => setDeleteTarget({ item: selected, references })}
                                disabled={loadingRefs}
                                title={references.length > 0 ? 'Warning: image is in use — you will be asked to confirm' : 'Delete image'}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-40 cursor-pointer"
                            >
                                <Trash2 size={15} /> Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title={
                    deleteTarget?.references?.length > 0
                        ? 'Warning: Image is currently in use'
                        : 'Delete image permanently?'
                }
                message={
                    deleteTarget?.references?.length > 0
                        ? `"${deleteTarget.item.originalFilename}" is currently used in:\n• ${deleteTarget.references.map((r) => r.label).join('\n• ')}\n\nDeleting it will permanently remove the file from server storage and clear the image from all places listed above.`
                        : `Delete "${deleteTarget?.item?.originalFilename}" and all WebP variants from persistent server storage?`
                }
                confirmLabel={deleteTarget?.references?.length > 0 ? 'Delete Anyway' : 'Delete'}
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => !deleting && setDeleteTarget(null)}
            />
        </div>
    );
}
