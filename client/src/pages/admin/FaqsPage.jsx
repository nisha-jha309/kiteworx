import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Loader2, X, Search } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const emptyForm = { question: '', answer: '', status: 'published' };

export default function FaqsPage({ embedded = false }) {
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
            const res = await adminApi.get('/admin/faqs');
            setItems(res.data?.data || []);
        } catch {
            toast.error('Could not load FAQs.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const filtered = items.filter((f) => {
        const q = search.trim().toLowerCase();
        return !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    });

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editing) {
                await adminApi.put(`/admin/faqs/${editing._id}`, form);
                toast.success('FAQ updated.');
            } else {
                await adminApi.post('/admin/faqs', form);
                toast.success('FAQ added.');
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
            await adminApi.patch('/admin/faqs/reorder', { ids: next.map((x) => x._id) });
            toast.success('Order updated.');
        } catch {
            load();
        }
    };

    const handleDelete = async () => {
        try {
            await adminApi.delete(`/admin/faqs/${deleteTarget._id}`);
            toast.success('FAQ deleted.');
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
                        <h3 className="text-base font-bold text-navy">FAQ Items</h3>
                    ) : (
                        <h1 className="text-2xl font-bold text-navy">FAQs</h1>
                    )}
                    <p className="text-sm text-slate-500">Manage frequently asked questions shown on the homepage.</p>
                </div>
                <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); setModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                    <Plus size={16} /> Add FAQ
                </button>
            </div>

            <div className="relative max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search FAQs…" className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm" />
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : (
                <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                    {filtered.map((item) => {
                        const realIdx = items.findIndex((x) => x._id === item._id);
                        return (
                            <div key={item._id} className="p-5 flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-bold text-navy">{item.question}</p>
                                        {item.status !== 'published' && <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">Draft</span>}
                                    </div>
                                    <p className="mt-1 text-sm text-slate-600">{item.answer}</p>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                    {!search && (
                                        <>
                                            <button type="button" onClick={() => move(realIdx, -1)} disabled={realIdx === 0} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp size={14} /></button>
                                            <button type="button" onClick={() => move(realIdx, 1)} disabled={realIdx === items.length - 1} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown size={14} /></button>
                                        </>
                                    )}
                                    <button type="button" onClick={() => { setEditing(item); setForm({ question: item.question, answer: item.answer, status: item.status }); setModalOpen(true); }} className="p-1.5 rounded hover:bg-slate-100 text-navy cursor-pointer"><Pencil size={15} /></button>
                                    <button type="button" onClick={() => setDeleteTarget(item)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setModalOpen(false)}>
                    <form onSubmit={handleSave} className="w-full max-w-lg rounded-2xl bg-white shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400"><X size={20} /></button>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Question *</label>
                            <input required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Answer *</label>
                            <textarea required rows={4} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
                        </div>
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
                title="Delete FAQ?"
                message={`Delete "${deleteTarget?.question}"?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
