import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Loader2, X, Star } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const emptyForm = { seats: '', label: '', dropdownLabel: '', badge: '', isDefaultSelected: false, showInEnquiryForm: true, status: 'published' };

export default function ConfigurationsPage({ embedded = false }) {
    const toast = useToast();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/configurations');
            setItems(res.data?.data || []);
        } catch {
            toast.error('Could not load office configurations.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const openEdit = (item) => {
        setEditing(item);
        const src = item.draftData ? { ...item, ...item.draftData } : item;
        setForm({
            seats: src.seats,
            label: src.label,
            dropdownLabel: src.dropdownLabel || '',
            badge: src.badge || '',
            isDefaultSelected: Boolean(src.isDefaultSelected),
            showInEnquiryForm: src.showInEnquiryForm !== false,
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, seats: Number(form.seats) };
            if (editing) {
                await adminApi.put(`/admin/configurations/${editing._id}`, payload);
                toast.success('Configuration updated.');
            } else {
                await adminApi.post('/admin/configurations', payload);
                toast.success('Configuration added.');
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
            await adminApi.patch('/admin/configurations/reorder', { ids: next.map((x) => x._id) });
            toast.success('Order updated.');
        } catch {
            load();
        }
    };

    const handleDelete = async () => {
        try {
            await adminApi.delete(`/admin/configurations/${deleteTarget._id}`);
            toast.success('Configuration deleted.');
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
                        <h3 className="text-base font-bold text-navy">Seating Configurations</h3>
                    ) : (
                        <h1 className="text-2xl font-bold text-navy">Office Configurations</h1>
                    )}
                    <p className="text-sm text-slate-500">Powers both the seating cards and the enquiry form dropdown automatically.</p>
                </div>
                <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); setModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                    <Plus size={16} /> Add Configuration
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : (
                <div className={embedded ? 'grid sm:grid-cols-2 gap-4' : 'grid sm:grid-cols-2 lg:grid-cols-4 gap-4'}>
                    {items.map((item, idx) => (
                        <div key={item._id} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-navy/10 text-navy px-2.5 py-0.5 text-xs font-semibold">{item.badge || 'Standard'}</span>
                                    {item.isDefaultSelected && <Star size={14} className="text-orange fill-orange" title="Default selected" />}
                                </div>
                                <p className="mt-4 text-3xl font-extrabold text-navy">{item.seats} <span className="text-sm font-medium text-slate-500">Seats</span></p>
                                <p className="mt-1 text-sm text-slate-600">{item.label}</p>
                                <p className="mt-2 text-[11px] text-slate-400">{item.showInEnquiryForm ? 'Shown in enquiry dropdown' : 'Hidden from dropdown'}</p>
                            </div>
                            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                                <div className="flex gap-1">
                                    <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp size={14} /></button>
                                    <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown size={14} /></button>
                                </div>
                                <div className="flex gap-1">
                                    <button type="button" onClick={() => openEdit(item)} className="p-1.5 rounded hover:bg-slate-100 text-navy cursor-pointer"><Pencil size={15} /></button>
                                    <button type="button" onClick={() => setDeleteTarget(item)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setModalOpen(false)}>
                    <form onSubmit={handleSave} className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">{editing ? 'Edit Configuration' : 'Add Configuration'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400"><X size={20} /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-navy mb-1">Seats *</label>
                                <input required type="number" min="1" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-navy mb-1">Badge</label>
                                <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Most Popular" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Card Label *</label>
                            <input required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Growing Businesses" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Enquiry Dropdown Label</label>
                            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="25 Workstations (Growing Business)" value={form.dropdownLabel} onChange={(e) => setForm({ ...form, dropdownLabel: e.target.value })} />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-navy">
                            <input type="checkbox" className="accent-orange" checked={form.isDefaultSelected} onChange={(e) => setForm({ ...form, isDefaultSelected: e.target.checked })} />
                            Default selected on homepage & enquiry form
                        </label>
                        <label className="flex items-center gap-2 text-sm text-navy">
                            <input type="checkbox" className="accent-orange" checked={form.showInEnquiryForm} onChange={(e) => setForm({ ...form, showInEnquiryForm: e.target.checked })} />
                            Show inside Contact Form dropdown
                        </label>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
                            <button type="submit" disabled={saving} className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white cursor-pointer">{saving ? 'Saving…' : 'Save & Publish'}</button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete configuration?"
                message={`Remove the ${deleteTarget?.seats}-seat configuration?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
