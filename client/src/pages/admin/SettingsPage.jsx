import { useState, useEffect, useCallback } from 'react';
import { Loader2, ImagePlus, Plus, Trash2, Lock } from 'lucide-react';
import { adminApi, resolveMediaUrl, setCsrfToken } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import SavePublishBar from '../../components/admin/SavePublishBar';
import MediaPickerModal from '../../components/admin/MediaPickerModal';

const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-orange focus:outline-none';

export default function SettingsPage() {
    const toast = useToast();
    const [tab, setTab] = useState('general');
    const [form, setForm] = useState(null);
    const [mediaMap, setMediaMap] = useState({});
    const [hasUnpub, setHasUnpub] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [picker, setPicker] = useState({ open: false, path: '', folder: 'branding' });

    const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
    const [pwSaving, setPwSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/settings');
            const doc = res.data?.data;
            setForm(structuredClone(doc.draftData || doc.publishedData));
            setMediaMap(doc.mediaMap || {});
            setHasUnpub(Boolean(doc.hasUnpublishedChanges));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not load settings.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const saveDraft = async () => {
        setSaving(true);
        try {
            await adminApi.put('/admin/settings/draft', form);
            setHasUnpub(true);
            toast.success('Settings draft saved.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Validation failed.');
        } finally {
            setSaving(false);
        }
    };

    const publish = async () => {
        setPublishing(true);
        try {
            await adminApi.put('/admin/settings/draft', form);
            await adminApi.post('/admin/settings/publish');
            setHasUnpub(false);
            toast.success('Site settings published!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Publish failed.');
        } finally {
            setPublishing(false);
        }
    };

    const handlePreview = async () => {
        try {
            await adminApi.put('/admin/settings/draft', form);
            const res = await adminApi.post('/admin/preview-token');
            window.open(`/?previewToken=${encodeURIComponent(res.data.data.token)}`, '_blank', 'noopener');
        } catch {
            toast.error('Could not open preview.');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pw.newPassword !== pw.confirm) {
            return toast.error('New passwords do not match.');
        }
        setPwSaving(true);
        try {
            const res = await adminApi.post('/auth/change-password', {
                currentPassword: pw.currentPassword,
                newPassword: pw.newPassword,
            });
            setCsrfToken(res.data?.csrfToken || '');
            setPw({ currentPassword: '', newPassword: '', confirm: '' });
            toast.success('Password updated successfully.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Password update failed.');
        } finally {
            setPwSaving(false);
        }
    };

    const renderMediaSlot = (section, field, label) => {
        const id = form?.[section]?.[field];
        const media = id ? mediaMap[String(id)] : null;
        return (
            <div>
                <span className="block text-xs font-semibold text-navy mb-1.5">{label}</span>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                        {media ? <img src={resolveMediaUrl(media.variants?.thumb?.url || media.url)} alt="" className="max-w-full max-h-full object-contain" /> : <ImagePlus size={18} className="text-slate-300" />}
                    </div>
                    <button type="button" onClick={() => setPicker({ open: true, section, field, folder: 'branding' })} className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                        {media ? 'Replace' : 'Choose'}
                    </button>
                    {media && (
                        <button type="button" onClick={() => setForm((f) => ({ ...f, [section]: { ...f[section], [field]: null } }))} className="text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer">
                            Clear
                        </button>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-orange" size={32} /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-navy">Site Settings & Security</h1>
                    <p className="text-sm text-slate-500">Global branding, single-source office address, navigation, SEO, and password.</p>
                </div>
                <div className="flex rounded-lg bg-slate-200/70 p-1 text-xs font-semibold">
                    {['general', 'navigation', 'seo', 'security'].map((t) => (
                        <button key={t} type="button" onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-md capitalize cursor-pointer ${tab === t ? 'bg-white text-navy shadow-xs' : 'text-slate-600'}`}>
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {tab === 'general' && form && (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
                    <h2 className="text-base font-bold text-navy">Branding & Address</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {renderMediaSlot('branding', 'logoMediaId', 'Brand Logo')}
                        {renderMediaSlot('branding', 'faviconMediaId', 'Browser Favicon')}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div><label className="block text-xs font-semibold text-navy mb-1">Site Name</label><input className={inputCls} value={form.branding.siteName} onChange={(e) => setForm({ ...form, branding: { ...form.branding, siteName: e.target.value } })} /></div>
                        <div><label className="block text-xs font-semibold text-navy mb-1">Footer Tagline</label><input className={inputCls} value={form.branding.tagline} onChange={(e) => setForm({ ...form, branding: { ...form.branding, tagline: e.target.value } })} /></div>
                    </div>
                    <div><label className="block text-xs font-semibold text-navy mb-1">Footer Short Description</label><textarea rows={2} className={inputCls} value={form.branding.shortDescription} onChange={(e) => setForm({ ...form, branding: { ...form.branding, shortDescription: e.target.value } })} /></div>

                    <div className="border-t border-slate-100 pt-4 space-y-4">
                        <h3 className="text-sm font-bold text-navy">Physical Office Address (used in Contact & Footer)</h3>
                        <div><label className="block text-xs font-semibold text-navy mb-1">Business Name</label><input className={inputCls} value={form.location.businessName} onChange={(e) => setForm({ ...form, location: { ...form.location, businessName: e.target.value } })} /></div>
                        <div><label className="block text-xs font-semibold text-navy mb-1">Full Address</label><textarea rows={2} className={inputCls} value={form.location.addressLine} onChange={(e) => setForm({ ...form, location: { ...form.location, addressLine: e.target.value } })} /></div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div><label className="block text-xs font-semibold text-navy mb-1">Copyright Text</label><input className={inputCls} value={form.footer.copyrightText} onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })} /></div>
                            <div><label className="block text-xs font-semibold text-navy mb-1">Footer Bottom Note</label><input className={inputCls} value={form.footer.bottomNote} onChange={(e) => setForm({ ...form, footer: { ...form.footer, bottomNote: e.target.value } })} /></div>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'navigation' && form && (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-bold text-navy">Header Links</h2>
                            <button type="button" onClick={() => setForm({ ...form, navigation: { ...form.navigation, headerLinks: [...form.navigation.headerLinks, { label: '', href: '#', order: form.navigation.headerLinks.length + 1, isVisible: true }] } })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add Link</button>
                        </div>
                        {form.navigation.headerLinks.map((lnk, i) => (
                            <div key={i} className="flex gap-2 items-center">
                                <input className={inputCls} placeholder="Label" value={lnk.label} onChange={(e) => { const list = [...form.navigation.headerLinks]; list[i] = { ...list[i], label: e.target.value }; setForm({ ...form, navigation: { ...form.navigation, headerLinks: list } }); }} />
                                <input className={inputCls} placeholder="#section" value={lnk.href} onChange={(e) => { const list = [...form.navigation.headerLinks]; list[i] = { ...list[i], href: e.target.value }; setForm({ ...form, navigation: { ...form.navigation, headerLinks: list } }); }} />
                                <button type="button" onClick={() => setForm({ ...form, navigation: { ...form.navigation, headerLinks: form.navigation.headerLinks.filter((_, idx) => idx !== i) } })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                            </div>
                        ))}
                        <div className="grid sm:grid-cols-2 gap-4 pt-2">
                            <div><label className="block text-xs font-semibold text-navy mb-1">Header CTA Label</label><input className={inputCls} value={form.navigation.headerCta.label} onChange={(e) => setForm({ ...form, navigation: { ...form.navigation, headerCta: { ...form.navigation.headerCta, label: e.target.value } } })} /></div>
                            <div><label className="block text-xs font-semibold text-navy mb-1">Header CTA Link</label><input className={inputCls} value={form.navigation.headerCta.href} onChange={(e) => setForm({ ...form, navigation: { ...form.navigation, headerCta: { ...form.navigation.headerCta, href: e.target.value } } })} /></div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-bold text-navy">Footer Quick Links</h2>
                            <button type="button" onClick={() => setForm({ ...form, navigation: { ...form.navigation, footerQuickLinks: [...form.navigation.footerQuickLinks, { label: '', href: '#', order: form.navigation.footerQuickLinks.length + 1, isVisible: true }] } })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add Link</button>
                        </div>
                        {form.navigation.footerQuickLinks.map((lnk, i) => (
                            <div key={i} className="flex gap-2 items-center">
                                <input className={inputCls} placeholder="Label" value={lnk.label} onChange={(e) => { const list = [...form.navigation.footerQuickLinks]; list[i] = { ...list[i], label: e.target.value }; setForm({ ...form, navigation: { ...form.navigation, footerQuickLinks: list } }); }} />
                                <input className={inputCls} placeholder="#section" value={lnk.href} onChange={(e) => { const list = [...form.navigation.footerQuickLinks]; list[i] = { ...list[i], href: e.target.value }; setForm({ ...form, navigation: { ...form.navigation, footerQuickLinks: list } }); }} />
                                <button type="button" onClick={() => setForm({ ...form, navigation: { ...form.navigation, footerQuickLinks: form.navigation.footerQuickLinks.filter((_, idx) => idx !== i) } })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'seo' && form && (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <h2 className="text-base font-bold text-navy">SEO & 404 Page Copy</h2>
                    <div><label className="block text-xs font-semibold text-navy mb-1">Page Title</label><input className={inputCls} value={form.seo.title} onChange={(e) => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })} /></div>
                    <div><label className="block text-xs font-semibold text-navy mb-1">Meta Description</label><textarea rows={3} className={inputCls} value={form.seo.description} onChange={(e) => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })} /></div>
                    {renderMediaSlot('seo', 'ogImageMediaId', 'Social Share (OG) Image')}

                    <div className="border-t border-slate-100 pt-4 grid sm:grid-cols-2 gap-4">
                        <div><label className="block text-xs font-semibold text-navy mb-1">404 Eyebrow</label><input className={inputCls} value={form.notFound.eyebrow} onChange={(e) => setForm({ ...form, notFound: { ...form.notFound, eyebrow: e.target.value } })} /></div>
                        <div><label className="block text-xs font-semibold text-navy mb-1">404 Heading</label><input className={inputCls} value={form.notFound.title} onChange={(e) => setForm({ ...form, notFound: { ...form.notFound, title: e.target.value } })} /></div>
                        <div className="sm:col-span-2"><label className="block text-xs font-semibold text-navy mb-1">404 Message</label><input className={inputCls} value={form.notFound.message} onChange={(e) => setForm({ ...form, notFound: { ...form.notFound, message: e.target.value } })} /></div>
                        <div><label className="block text-xs font-semibold text-navy mb-1">404 Button Label</label><input className={inputCls} value={form.notFound.buttonLabel} onChange={(e) => setForm({ ...form, notFound: { ...form.notFound, buttonLabel: e.target.value } })} /></div>
                    </div>
                </div>
            )}

            {tab === 'security' && (
                <form onSubmit={handleChangePassword} className="max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center gap-2 text-navy"><Lock size={18} className="text-orange" /><h2 className="text-base font-bold">Change Admin Password</h2></div>
                    <p className="text-xs text-slate-500">Minimum 10 characters with at least one letter and one number. Other active sessions will be signed out.</p>
                    <div><label className="block text-xs font-semibold text-navy mb-1">Current Password</label><input required type="password" className={inputCls} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
                    <div><label className="block text-xs font-semibold text-navy mb-1">New Password</label><input required type="password" minLength={10} className={inputCls} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
                    <div><label className="block text-xs font-semibold text-navy mb-1">Confirm New Password</label><input required type="password" minLength={10} className={inputCls} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
                    <button type="submit" disabled={pwSaving} className="rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                        {pwSaving ? 'Updating…' : 'Update Password'}
                    </button>
                </form>
            )}

            {tab !== 'security' && (
                <SavePublishBar
                    hasUnpublishedChanges={hasUnpub}
                    saving={saving}
                    publishing={publishing}
                    onSaveDraft={saveDraft}
                    onPublish={publish}
                    onPreview={handlePreview}
                />
            )}

            <MediaPickerModal
                open={picker.open}
                defaultFolder={picker.folder}
                selectedId={picker.section ? form?.[picker.section]?.[picker.field] : null}
                onSelect={(m) => {
                    setMediaMap((prev) => ({ ...prev, [m.id]: m }));
                    setForm((f) => ({ ...f, [picker.section]: { ...f[picker.section], [picker.field]: m.id } }));
                }}
                onClose={() => setPicker({ open: false, section: '', field: '', folder: 'branding' })}
            />
        </div>
    );
}
