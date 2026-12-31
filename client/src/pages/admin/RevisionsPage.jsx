import { useState, useEffect, useCallback } from 'react';
import { History, RotateCcw, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

export default function RevisionsPage() {
    const toast = useToast();
    const [items, setItems] = useState([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [restoreTarget, setRestoreTarget] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/revisions', {
                params: filter ? { entityType: filter } : undefined,
            });
            setItems(res.data?.data || []);
        } catch {
            toast.error('Could not load revision history.');
        } finally {
            setLoading(false);
        }
    }, [filter, toast]);

    useEffect(() => { load(); }, [load]);

    const handleRestore = async () => {
        if (!restoreTarget) return;
        try {
            await adminApi.post(`/admin/revisions/${restoreTarget._id}/restore`);
            toast.success('Restored to draft. Review and publish when ready.');
            setRestoreTarget(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Restore failed.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-navy">Revision History</h1>
                    <p className="text-sm text-slate-500">Restore any previous snapshot back into draft without affecting the live site immediately.</p>
                </div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option value="">All Content Types</option>
                    <option value="site_settings">Site Settings</option>
                    <option value="page_section">Page Sections</option>
                    <option value="workspace">Workspaces</option>
                    <option value="office_configuration">Office Configurations</option>
                    <option value="amenity">Amenities</option>
                    <option value="gallery_item">Gallery Items</option>
                    <option value="faq">FAQs</option>
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 py-16 text-center text-sm text-slate-500">No revisions recorded yet.</div>
            ) : (
                <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                    {items.map((rev) => (
                        <div key={rev._id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <History size={18} className="text-orange mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-sm font-bold text-navy">
                                        {rev.entityLabel || rev.entityType}
                                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                                            {String(rev.action).replace('_', ' ')}
                                        </span>
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {new Date(rev.createdAt).toLocaleString()} · {rev.createdBy?.name || 'System'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setRestoreTarget(rev)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy hover:border-orange hover:text-orange cursor-pointer"
                            >
                                <RotateCcw size={13} /> Restore to Draft
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(restoreTarget)}
                danger={false}
                title="Restore snapshot to draft?"
                message={`Restore "${restoreTarget?.entityLabel || restoreTarget?.entityType}" from ${restoreTarget ? new Date(restoreTarget.createdAt).toLocaleString() : ''} into draft? You can review and publish it afterwards.`}
                confirmLabel="Restore to Draft"
                onConfirm={handleRestore}
                onCancel={() => setRestoreTarget(null)}
            />
        </div>
    );
}
