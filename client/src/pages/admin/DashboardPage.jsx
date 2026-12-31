import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    Inbox,
    Building2,
    HelpCircle,
    HardDrive,
    UploadCloud,
    Eye,
    ArrowRight,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatBytes } from '../../utils/mediaUrl';
import { useToast } from '../../components/admin/Toast';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const statusStyles = {
    new: 'bg-orange/10 text-orange',
    contacted: 'bg-blue-50 text-blue-700',
    tour_scheduled: 'bg-emerald-50 text-emerald-700',
    closed: 'bg-slate-100 text-slate-600',
};

export default function DashboardPage() {
    const toast = useToast();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [publishConfirm, setPublishConfirm] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await adminApi.get('/admin/overview');
            setData(res.data?.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load dashboard overview.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handlePreview = async () => {
        try {
            const res = await adminApi.post('/admin/preview-token');
            window.open(`/?previewToken=${encodeURIComponent(res.data.data.token)}`, '_blank', 'noopener');
        } catch {
            toast.error('Could not open preview.');
        }
    };

    const handlePublishAll = async () => {
        setPublishing(true);
        try {
            await adminApi.post('/admin/publish-all');
            toast.success('All draft changes published to the live website.');
            setPublishConfirm(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Publish failed.');
        } finally {
            setPublishing(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-orange" size={32} /></div>;
    }

    if (error) {
        return (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-6 flex items-center gap-3 text-red-700">
                <AlertCircle size={20} />
                <span>{error}</span>
            </div>
        );
    }

    const counts = data?.counts || {};

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-navy">Dashboard Overview</h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Version v{data?.contentVersion || 1}
                        {data?.lastPublishedAt ? ` · Last published ${new Date(data.lastPublishedAt).toLocaleString()}` : ''}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handlePreview}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50 cursor-pointer"
                    >
                        <Eye size={16} /> Preview Drafts
                    </button>
                    {data?.unpublishedChangesCount > 0 && (
                        <button
                            type="button"
                            onClick={() => setPublishConfirm(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer"
                        >
                            <UploadCloud size={16} /> Publish All ({data.unpublishedChangesCount})
                        </button>
                    )}
                </div>
            </div>

            {data?.unpublishedChangesCount > 0 && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-2">
                    <span>
                        You have <strong>{data.unpublishedChangesCount}</strong> unpublished draft change(s). Public visitors will not see them until published.
                    </span>
                    <button
                        type="button"
                        onClick={() => setPublishConfirm(true)}
                        className="font-bold text-amber-900 underline cursor-pointer"
                    >
                        Publish now
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link to="/admin/enquiries" className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-orange transition">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">New Enquiries</span>
                        <Inbox size={18} className="text-orange" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-navy">{counts.enquiriesNew ?? 0}</p>
                    <p className="text-xs text-slate-500 mt-1">{counts.enquiriesTotal ?? 0} total tour requests</p>
                </Link>

                <Link to="/admin/sections" className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-orange transition">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Workspaces & Configs</span>
                        <Building2 size={18} className="text-navy" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-navy">{counts.workspaces ?? 0}</p>
                    <p className="text-xs text-slate-500 mt-1">{counts.configurations ?? 0} seat configs · {counts.amenities ?? 0} amenities</p>
                </Link>

                <Link to="/admin/sections" className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-orange transition">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">FAQs</span>
                        <HelpCircle size={18} className="text-navy" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-navy">{counts.faqs ?? 0}</p>
                    <p className="text-xs text-slate-500 mt-1">Manage under Page Sections</p>
                </Link>

                <Link to="/admin/media" className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-orange transition">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Media Storage</span>
                        <HardDrive size={18} className="text-navy" />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold text-navy">{counts.mediaFiles ?? 0}</p>
                    <p className="text-xs text-slate-500 mt-1">{formatBytes(counts.mediaBytes)} WebP variants on disk</p>
                </Link>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                        <h2 className="font-bold text-navy">Recent Tour Enquiries</h2>
                        <Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-semibold text-orange hover:underline">
                            View all <ArrowRight size={14} />
                        </Link>
                    </div>
                    {(!data?.recentEnquiries || data.recentEnquiries.length === 0) ? (
                        <p className="p-6 text-sm text-slate-500 text-center">No enquiries submitted yet.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {data.recentEnquiries.map((e) => (
                                <li key={e._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-navy truncate">{e.fullName}</p>
                                        <p className="text-xs text-slate-500 truncate">
                                            {e.companyName || 'Individual'} · {e.workstationsRequired} seats
                                        </p>
                                    </div>
                                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusStyles[e.status] || statusStyles.new}`}>
                                        {String(e.status).replace('_', ' ')}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                        <h2 className="font-bold text-navy">Recent Content Activity</h2>
                        <Link to="/admin/revisions" className="inline-flex items-center gap-1 text-xs font-semibold text-orange hover:underline">
                            Revisions <ArrowRight size={14} />
                        </Link>
                    </div>
                    {(!data?.recentRevisions || data.recentRevisions.length === 0) ? (
                        <p className="p-6 text-sm text-slate-500 text-center">No edits recorded yet.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {data.recentRevisions.map((r) => (
                                <li key={r._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-navy truncate">{r.entityLabel || r.entityType}</p>
                                        <p className="text-xs text-slate-500">
                                            {String(r.action).replace('_', ' ')} · {new Date(r.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                        {String(r.entityType).replace('_', ' ')}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={publishConfirm}
                danger={false}
                title="Publish all draft changes?"
                message={`This will push ${data?.unpublishedChangesCount || 0} pending draft change(s) live to the public Kiteworx website.`}
                confirmLabel="Publish All Live"
                loading={publishing}
                onConfirm={handlePublishAll}
                onCancel={() => setPublishConfirm(false)}
            />
        </div>
    );
}
