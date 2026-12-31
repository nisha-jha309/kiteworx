import { useState, useEffect, useCallback } from 'react';
import { Search, Download, Trash2, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const STATUSES = ['all', 'new', 'contacted', 'tour_scheduled', 'closed'];
const STATUS_BADGES = {
    new: 'bg-orange/10 text-orange',
    contacted: 'bg-blue-50 text-blue-700',
    tour_scheduled: 'bg-emerald-50 text-emerald-700',
    closed: 'bg-slate-100 text-slate-600',
};

export default function EnquiriesPage() {
    const toast = useToast();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusCounts, setStatusCounts] = useState({});
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [status, setStatus] = useState('all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('newest');
    const [page, setPage] = useState(1);

    const [active, setActive] = useState(null);
    const [editStatus, setEditStatus] = useState('new');
    const [editNotes, setEditNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/enquiries', {
                params: {
                    status: status === 'all' ? undefined : status,
                    search: search.trim() || undefined,
                    sort,
                    page,
                    limit: 15,
                },
            });
            setItems(res.data?.data || []);
            setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
            setStatusCounts(res.data?.statusCounts || {});
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not load enquiries.');
        } finally {
            setLoading(false);
        }
    }, [status, search, sort, page, toast]);

    useEffect(() => {
        load();
    }, [load]);

    const openDetail = (item) => {
        setActive(item);
        setEditStatus(item.status);
        setEditNotes(item.adminNotes || '');
    };

    const handleSave = async () => {
        if (!active) return;
        setSaving(true);
        try {
            await adminApi.patch(`/admin/enquiries/${active._id}`, {
                status: editStatus,
                adminNotes: editNotes,
            });
            toast.success('Enquiry updated.');
            setActive(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await adminApi.delete(`/admin/enquiries/${deleteTarget._id}`);
            toast.success('Enquiry deleted.');
            setDeleteTarget(null);
            if (active?._id === deleteTarget._id) setActive(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed.');
        }
    };

    const handleExport = async () => {
        try {
            const res = await adminApi.get('/admin/enquiries/export', {
                params: { status: status === 'all' ? undefined : status },
                responseType: 'blob',
            });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'kiteworx-enquiries.csv';
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            toast.error('CSV export failed.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-navy">Tour Enquiries</h1>
                    <p className="text-sm text-slate-500">{pagination.total} matching enquiry record(s)</p>
                </div>
                <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50 cursor-pointer"
                >
                    <Download size={16} /> Export CSV
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {STATUSES.map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => { setStatus(s); setPage(1); }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                            status === s ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        {s === 'all' ? 'All' : `${s.replace('_', ' ')} (${statusCounts[s] || 0})`}
                    </button>
                ))}
            </div>

            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search name, company, email, or phone…"
                        className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-orange focus:outline-none"
                    />
                </div>
                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
                {loading ? (
                    <div className="flex justify-center py-16"><Loader2 className="animate-spin text-orange" size={28} /></div>
                ) : items.length === 0 ? (
                    <p className="py-16 text-center text-sm text-slate-500">No enquiries found.</p>
                ) : (
                    <table className="w-full text-sm text-left min-w-[700px]">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Lead</th>
                                <th className="px-4 py-3">Contact</th>
                                <th className="px-4 py-3">Seats</th>
                                <th className="px-4 py-3">Submitted</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item) => (
                                <tr key={item._id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-navy">{item.fullName}</p>
                                        <p className="text-xs text-slate-500">{item.companyName || '—'}</p>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600">
                                        <p>{item.email}</p>
                                        <p>{item.mobileNumber}</p>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-navy">{item.workstationsRequired}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500">
                                        {new Date(item.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGES[item.status] || STATUS_BADGES.new}`}>
                                            {String(item.status).replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button
                                            type="button"
                                            onClick={() => openDetail(item)}
                                            className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-navy hover:border-orange hover:text-orange cursor-pointer"
                                        >
                                            Manage
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(item)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                            aria-label="Delete enquiry"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Page {pagination.page} of {pagination.totalPages}</span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => p - 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer"
                        >
                            <ChevronLeft size={14} /> Prev
                        </button>
                        <button
                            type="button"
                            disabled={page >= pagination.totalPages}
                            onClick={() => setPage((p) => p + 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40 cursor-pointer"
                        >
                            Next <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            )}

            {active && (
                <div className="fixed inset-0 z-50 flex items-center justify-end bg-navy-dark/50" onClick={() => setActive(null)}>
                    <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 overflow-y-auto flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">Enquiry Details</h2>
                            <button type="button" onClick={() => setActive(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm">
                            <p><strong className="text-navy">Name:</strong> {active.fullName}</p>
                            <p><strong className="text-navy">Company:</strong> {active.companyName || 'N/A'}</p>
                            <p><strong className="text-navy">Email:</strong> {active.email}</p>
                            <p><strong className="text-navy">Mobile:</strong> {active.mobileNumber}</p>
                            <p><strong className="text-navy">Workstations:</strong> {active.workstationsRequired}</p>
                            <p><strong className="text-navy">Move-in Date:</strong> {active.preferredMoveInDate ? new Date(active.preferredMoveInDate).toDateString() : 'Not specified'}</p>
                            <p><strong className="text-navy">Notes from Lead:</strong> {active.additionalRequirements || 'None'}</p>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Status</label>
                            <select
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                            >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="tour_scheduled">Tour Scheduled</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Internal Notes</label>
                            <textarea
                                rows={4}
                                value={editNotes}
                                onChange={(e) => setEditNotes(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange focus:outline-none"
                                placeholder="Add call summary, tour date, pricing discussed…"
                            />
                        </div>

                        <div className="mt-auto flex gap-3 pt-4 border-t border-slate-200">
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 rounded-lg bg-orange py-2.5 text-sm font-semibold text-white hover:bg-orange-hover disabled:opacity-60 cursor-pointer"
                            >
                                {saving ? 'Saving…' : 'Save Updates'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(active)}
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete enquiry?"
                message={`Permanently delete the tour request from ${deleteTarget?.fullName || ''}?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
