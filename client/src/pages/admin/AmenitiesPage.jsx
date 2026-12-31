import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Loader2, X, Search } from 'lucide-react';
import { adminApi } from '../../services/api';
import { getPublicIcon } from '../../constants/publicIconMap';
import { useToast } from '../../components/admin/Toast';
import IconPicker from '../../components/admin/IconPicker';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const emptyForm = { title: '', iconKey: 'CheckCircle', status: 'published' };

export default function AmenitiesPage({ embedded = false }) {
    const toast = useToast();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/amenities');
            setItems(res.data?.data || []);
        } catch {
            toast.error('Could not load amenities.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const filtered = items.filter((i) => !search.trim() || i.title.toLowerCase().includes(search.trim().toLowerCase()));

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await adminApi.put(`/admin/amenities/${editing._id}`, form);
                toast.success('Amenity updated.');
            } else {
                await adminApi.post('/admin/amenities', form);
                toast.success('Amenity added.');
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
            await adminApi.patch('/admin/amenities/reorder', { ids: next.map((x) => x._id) });
            toast.success('Order updated.');
        } catch {
            load();
        }
    };

    const handleDelete = async () => {
        try {
            await adminApi.delete(`/admin/amenities/${deleteTarget._id}`);
            toast.success('Amenity deleted.');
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
                        <h3 className="text-base font-bold text-navy">Amenity Items</h3>
                    ) : (
                        <h1 className="text-2xl font-bold text-navy">Amenities & Facilities</h1>
                    )}
                    <p className="text-sm text-slate-500">Pick icons visually — no manual icon names or code required.</p>
                </div>
                <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); setModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                    <Plus size={16} /> Add Amenity
                </button>
            </div>

            <div className="relative max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter amenities…"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-orange focus:outline-none"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : (
                <div className={embedded ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}>
                    {filtered.map((item) => {
                        const Icon = getPublicIcon(item.iconKey);
                        const realIdx = items.findIndex((x) => x._id === item._id);
                        return (
                            <div key={item._id} className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <span className="p-3 rounded-xl bg-navy/5 text-orange shrink-0"><Icon size={22} /></span>
                                    <p className="text-sm font-bold text-navy leading-snug">{item.title}</p>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    <div className="flex gap-1">
                                        {!search && (
                                            <>
                                                <button type="button" onClick={() => move(realIdx, -1)} disabled={realIdx === 0} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp size={14} /></button>
                                                <button type="button" onClick={() => move(realIdx, 1)} disabled={realIdx === items.length - 1} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown size={14} /></button>
                                            </>
                                        )}
                                    </div>
                                    <div className="flex gap-1">
                                        <button type="button" onClick={() => { setEditing(item); setForm({ title: item.title, iconKey: item.iconKey, status: item.status }); setModalOpen(true); }} className="p-1.5 rounded hover:bg-slate-100 text-navy cursor-pointer"><Pencil size={15} /></button>
                                        <button type="button" onClick={() => setDeleteTarget(item)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setModalOpen(false)}>
                    <form onSubmit={handleSave} className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">{editing ? 'Edit Amenity' : 'Add Amenity'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400"><X size={20} /></button>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Title *</label>
                            <input required className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" placeholder="e.g. High-Speed WiFi" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>
                        <IconPicker label="Amenity Icon" value={form.iconKey} onChange={(iconKey) => setForm({ ...form, iconKey })} />
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Status</label>
                            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                                <option value="published">Published (Live)</option>
                                <option value="draft">Draft (Hidden)</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
                            <button type="submit" disabled={saving} className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white cursor-pointer">{saving ? 'Saving…' : 'Save'}</button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete amenity?"
                message={`Remove "${deleteTarget?.title}"?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
