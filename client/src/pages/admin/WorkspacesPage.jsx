import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Loader2, ImagePlus, X } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import MediaPickerModal from '../../components/admin/MediaPickerModal';

const emptyForm = { title: '', description: '', imageMediaId: null, imageAlt: '', isFeaturedWide: false, status: 'published' };

export default function WorkspacesPage({ embedded = false }) {
    const toast = useToast();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [previewMedia, setPreviewMedia] = useState(null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/workspaces');
            setItems(res.data?.data || []);
        } catch {
            toast.error('Could not load workspaces.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const openNew = () => {
        setEditing(null);
        setForm(emptyForm);
        setPreviewMedia(null);
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        const src = item.draftData ? { ...item, ...item.draftData } : item;
        setForm({
            title: src.title,
            description: src.description,
            imageMediaId: src.imageMediaId || null,
            imageAlt: src.imageAlt || '',
            isFeaturedWide: Boolean(src.isFeaturedWide),
            status: item.status,
        });
        setPreviewMedia(item.draftImageMedia || item.imageMedia || null);
        setModalOpen(true);
    };

    const handleSubmit = async (mode = 'publish') => {
        setSaving(true);
        try {
            if (editing) {
                await adminApi.put(`/admin/workspaces/${editing._id}?mode=${mode}`, {
                    ...form,
                    status: mode === 'draft' && editing.status !== 'published' ? 'draft' : form.status,
                });
                toast.success(mode === 'draft' ? 'Draft saved.' : 'Workspace published.');
            } else {
                await adminApi.post('/admin/workspaces', {
                    ...form,
                    status: mode === 'draft' ? 'draft' : 'published',
                });
                toast.success('Workspace created.');
            }
            setModalOpen(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed.');
        } finally {
            setSaving(false);
        }
    };

    const move = async (idx, dir) => {
        const next = [...items];
        const target = idx + dir;
        if (target < 0 || target >= next.length) return;
        [next[idx], next[target]] = [next[target], next[idx]];
        setItems(next);
        try {
            await adminApi.patch('/admin/workspaces/reorder', { ids: next.map((x) => x._id) });
            toast.success('Order updated.');
        } catch {
            load();
        }
    };

    const handlePublishToggle = async (item) => {
        try {
            await adminApi.post(`/admin/workspaces/${item._id}/${item.status === 'published' && !item.hasUnpublishedChanges ? 'unpublish' : 'publish'}`);
            toast.success('Status updated.');
            load();
        } catch {
            toast.error('Action failed.');
        }
    };

    const handleDelete = async () => {
        try {
            await adminApi.delete(`/admin/workspaces/${deleteTarget._id}`);
            toast.success('Workspace deleted.');
            setDeleteTarget(null);
            load();
        } catch {
            toast.error('Delete failed.');
        }
    };

    return (
        <div className={embedded ? 'space-y-4' : 'space-y-6'}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    {embedded ? (
                        <h3 className="text-base font-bold text-navy">Workspace Cards</h3>
                    ) : (
                        <h1 className="text-2xl font-bold text-navy">Workspaces</h1>
                    )}
                    <p className="text-sm text-slate-500">Manage workspace cards shown in the “Our Workspaces” section.</p>
                </div>
                <button type="button" onClick={openNew} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                    <Plus size={16} /> Add Workspace
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : (
                <div className={embedded ? 'grid sm:grid-cols-2 gap-4' : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5'}>
                    {items.map((item, idx) => (
                        <div key={item._id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col">
                            <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                                {item.imageMedia ? (
                                    <img src={resolveMediaUrl(item.imageMedia.variants?.md?.url || item.imageMedia.url)} alt={item.imageAlt || item.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-300"><ImagePlus size={32} /></div>
                                )}
                                <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${item.status === 'published' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
                                        {item.status}
                                    </span>
                                    {item.isFeaturedWide && <span className="rounded-full bg-navy text-white px-2.5 py-0.5 text-[11px] font-bold">Wide</span>}
                                    {item.hasUnpublishedChanges && item.status === 'published' && <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-bold">Draft edit</span>}
                                </div>
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <h3 className="font-bold text-navy">{item.title}</h3>
                                <p className="mt-1 text-xs text-slate-600 line-clamp-2 flex-1">{item.description}</p>
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                    <div className="flex gap-1">
                                        <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp size={15} /></button>
                                        <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown size={15} /></button>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <button type="button" onClick={() => handlePublishToggle(item)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50 cursor-pointer">
                                            {item.hasUnpublishedChanges || item.status !== 'published' ? 'Publish' : 'Unpublish'}
                                        </button>
                                        <button type="button" onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy cursor-pointer"><Pencil size={15} /></button>
                                        <button type="button" onClick={() => setDeleteTarget(item)} className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setModalOpen(false)}>
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">{editing ? 'Edit Workspace' : 'Add Workspace'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700"><X size={20} /></button>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Title *</label>
                            <input className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Description *</label>
                            <textarea rows={3} className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Card Image</label>
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                <div className="w-24 h-16 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                    {previewMedia ? <img src={resolveMediaUrl(previewMedia.variants?.thumb?.url || previewMedia.url)} alt="" className="w-full h-full object-cover" /> : <ImagePlus size={20} className="text-slate-400" />}
                                </div>
                                <button type="button" onClick={() => setPickerOpen(true)} className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                                    {previewMedia ? 'Replace Image' : 'Choose Image'}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Image Alt Text</label>
                            <input className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" value={form.imageAlt} onChange={(e) => setForm({ ...form, imageAlt: e.target.value })} />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-navy font-medium">
                            <input type="checkbox" checked={form.isFeaturedWide} onChange={(e) => setForm({ ...form, isFeaturedWide: e.target.checked })} className="rounded border-slate-300 accent-orange" />
                            Featured wide card (spans 2 columns on desktop)
                        </label>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                            <button type="button" onClick={() => handleSubmit('draft')} disabled={saving} className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white cursor-pointer">Save Draft</button>
                            <button type="button" onClick={() => handleSubmit('publish')} disabled={saving} className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white cursor-pointer">Publish</button>
                        </div>
                    </div>
                </div>
            )}

            <MediaPickerModal
                open={pickerOpen}
                defaultFolder="workspaces"
                selectedId={form.imageMediaId}
                onSelect={(m) => { setForm((f) => ({ ...f, imageMediaId: m.id, imageAlt: f.imageAlt || m.altText || f.title })); setPreviewMedia(m); }}
                onClose={() => setPickerOpen(false)}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete workspace?"
                message={`Delete "${deleteTarget?.title}"?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
