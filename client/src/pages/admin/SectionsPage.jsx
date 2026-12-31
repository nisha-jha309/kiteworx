import { useState, useEffect, useCallback } from 'react';
import { Eye, EyeOff, ArrowUp, ArrowDown, Plus, Trash2, Loader2, ImagePlus } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import SavePublishBar from '../../components/admin/SavePublishBar';
import MediaPickerModal from '../../components/admin/MediaPickerModal';
import IconPicker from '../../components/admin/IconPicker';
import WorkspacesPage from './WorkspacesPage';
import ConfigurationsPage from './ConfigurationsPage';
import AmenitiesPage from './AmenitiesPage';
import GalleryPage from './GalleryPage';
import FaqsPage from './FaqsPage';

const Field = ({ label, children, hint }) => (
    <div>
        <label className="block text-xs font-semibold text-navy mb-1.5">{label}</label>
        {children}
        {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
);

const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-orange focus:outline-none';

export default function SectionsPage() {
    const toast = useToast();
    const [sections, setSections] = useState([]);
    const [mediaMap, setMediaMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedKey, setSelectedKey] = useState('hero');
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [previewing, setPreviewing] = useState(false);
    const [picker, setPicker] = useState({ open: false, field: '', folder: 'general' });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminApi.get('/admin/sections');
            const list = res.data?.data || [];
            setSections(list);
            setMediaMap(res.data?.mediaMap || {});
            const current = list.find((s) => s.sectionKey === selectedKey) || list[0];
            if (current) {
                setSelectedKey(current.sectionKey);
                setForm(structuredClone(current.draftData || current.publishedData || {}));
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not load sections.');
        } finally {
            setLoading(false);
        }
    }, [selectedKey, toast]);

    useEffect(() => {
        load();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const selectSection = (sec) => {
        setSelectedKey(sec.sectionKey);
        setForm(structuredClone(sec.draftData || sec.publishedData || {}));
    };

    const currentSec = sections.find((s) => s.sectionKey === selectedKey);

    const handleSaveDraft = async () => {
        setSaving(true);
        try {
            const res = await adminApi.put(`/admin/sections/${selectedKey}/draft`, form);
            setSections((prev) => prev.map((s) => (s.sectionKey === selectedKey ? res.data.data : s)));
            toast.success(`${currentSec?.label} draft saved.`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Validation failed.');
        } finally {
            setSaving(false);
        }
    };

    const handlePublish = async () => {
        setPublishing(true);
        try {
            await adminApi.put(`/admin/sections/${selectedKey}/draft`, form);
            const res = await adminApi.post(`/admin/sections/${selectedKey}/publish`);
            setSections((prev) => prev.map((s) => (s.sectionKey === selectedKey ? res.data.data : s)));
            toast.success(`${currentSec?.label} published live!`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Publish failed.');
        } finally {
            setPublishing(false);
        }
    };

    const handlePreview = async () => {
        setPreviewing(true);
        try {
            await adminApi.put(`/admin/sections/${selectedKey}/draft`, form);
            const tok = await adminApi.post('/admin/preview-token');
            window.open(`/?previewToken=${encodeURIComponent(tok.data.data.token)}`, '_blank', 'noopener');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not open preview.');
        } finally {
            setPreviewing(false);
        }
    };

    const toggleVisibility = async (sec) => {
        try {
            const res = await adminApi.patch(`/admin/sections/${sec.sectionKey}/visibility`, {
                isVisible: !sec.isVisible,
            });
            setSections((prev) => prev.map((s) => (s.sectionKey === sec.sectionKey ? res.data.data : s)));
            toast.success(`${sec.label} ${res.data.data.isVisible ? 'shown' : 'hidden'} on live site.`);
        } catch {
            toast.error('Failed to update visibility.');
        }
    };

    const moveSection = async (idx, dir) => {
        const next = [...sections];
        const target = idx + dir;
        if (target < 0 || target >= next.length) return;
        [next[idx], next[target]] = [next[target], next[idx]];
        setSections(next);
        try {
            await adminApi.patch('/admin/sections/reorder', { ids: next.map((s) => s.sectionKey) });
            toast.success('Section order updated.');
        } catch {
            toast.error('Failed to reorder sections.');
            load();
        }
    };

    const renderMediaControl = (field, label, folder) => {
        const mediaId = form?.[field];
        const media = mediaId ? mediaMap[String(mediaId)] : null;
        return (
            <Field label={label}>
                <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="w-28 h-20 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {media ? (
                            <img src={resolveMediaUrl(media.variants?.thumb?.url || media.url)} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <ImagePlus size={22} className="text-slate-400" />
                        )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-semibold text-navy truncate">{media?.originalFilename || 'No image selected'}</p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setPicker({ open: true, field, folder })}
                                className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-dark cursor-pointer"
                            >
                                {media ? 'Replace Image' : 'Choose Image'}
                            </button>
                            {media && (
                                <button
                                    type="button"
                                    onClick={() => setForm((f) => ({ ...f, [field]: null }))}
                                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 cursor-pointer"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </Field>
        );
    };

    if (loading) {
        return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-orange" size={32} /></div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-navy">Page Sections</h1>
                <p className="text-sm text-slate-500">Edit copy, reorder sections, or toggle visibility without altering the site design.</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
                {/* Ordered Section Selector */}
                <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Homepage Order ({sections.length})
                    </div>
                    <ul className="divide-y divide-slate-100">
                        {sections.map((sec, idx) => (
                            <li
                                key={sec.sectionKey}
                                className={`flex items-center gap-2 px-3 py-2.5 transition ${
                                    selectedKey === sec.sectionKey ? 'bg-orange/5' : 'hover:bg-slate-50'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => selectSection(sec)}
                                    className="flex-1 text-left min-w-0 cursor-pointer"
                                >
                                    <p className={`text-sm font-semibold truncate ${selectedKey === sec.sectionKey ? 'text-orange' : 'text-navy'}`}>
                                        {sec.label}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        {sec.hasUnpublishedChanges && (
                                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">Draft</span>
                                        )}
                                        {!sec.isVisible && (
                                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">Hidden</span>
                                        )}
                                    </div>
                                </button>
                                <div className="flex items-center gap-0.5 shrink-0">
                                    <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-navy disabled:opacity-30 cursor-pointer" title="Move up"><ArrowUp size={14} /></button>
                                    <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1} className="p-1 text-slate-400 hover:text-navy disabled:opacity-30 cursor-pointer" title="Move down"><ArrowDown size={14} /></button>
                                    <button type="button" onClick={() => toggleVisibility(sec)} className="p-1 text-slate-400 hover:text-orange cursor-pointer" title={sec.isVisible ? 'Hide section' : 'Show section'}>
                                        {sec.isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Section Form */}
                <div className="lg:col-span-8 space-y-5">
                    {form && currentSec && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h2 className="text-lg font-bold text-navy">{currentSec.label}</h2>
                                <span className="text-xs font-medium text-slate-400">#{currentSec.sectionKey}</span>
                            </div>

                            {selectedKey === 'hero' && (
                                <div className="space-y-4">
                                    <Field label="Optional Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} placeholder="Leave empty for clean hero" /></Field>
                                    <Field label="Main Headline (H1)"><input className={inputCls} value={form.headline || ''} onChange={(e) => setForm({ ...form, headline: e.target.value })} /></Field>
                                    <Field label="Description"><textarea rows={3} className={inputCls} value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
                                    {renderMediaControl('backgroundMediaId', 'Hero Background Image (LCP Priority)', 'hero')}
                                    <Field label="Background Image Alt Text"><input className={inputCls} value={form.backgroundAlt || ''} onChange={(e) => setForm({ ...form, backgroundAlt: e.target.value })} /></Field>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Primary CTA Label"><input className={inputCls} value={form.primaryCta?.label || ''} onChange={(e) => setForm({ ...form, primaryCta: { ...form.primaryCta, label: e.target.value } })} /></Field>
                                        <Field label="Primary CTA Link"><input className={inputCls} value={form.primaryCta?.href || ''} onChange={(e) => setForm({ ...form, primaryCta: { ...form.primaryCta, href: e.target.value } })} /></Field>
                                        <Field label="Secondary CTA Label"><input className={inputCls} value={form.secondaryCta?.label || ''} onChange={(e) => setForm({ ...form, secondaryCta: { ...form.secondaryCta, label: e.target.value } })} /></Field>
                                        <Field label="Secondary CTA Link"><input className={inputCls} value={form.secondaryCta?.href || ''} onChange={(e) => setForm({ ...form, secondaryCta: { ...form.secondaryCta, href: e.target.value } })} /></Field>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-navy">Key Highlights Bar</span>
                                            <button type="button" onClick={() => setForm({ ...form, highlights: [...(form.highlights || []), { value: '', label: '' }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add highlight</button>
                                        </div>
                                        {(form.highlights || []).map((h, i) => (
                                            <div key={i} className="flex gap-2">
                                                <input className={inputCls} placeholder="e.g. 6,200" value={h.value} onChange={(e) => { const list = [...form.highlights]; list[i] = { ...list[i], value: e.target.value }; setForm({ ...form, highlights: list }); }} />
                                                <input className={inputCls} placeholder="e.g. sq. ft." value={h.label} onChange={(e) => { const list = [...form.highlights]; list[i] = { ...list[i], label: e.target.value }; setForm({ ...form, highlights: list }); }} />
                                                <button type="button" onClick={() => setForm({ ...form, highlights: form.highlights.filter((_, idx) => idx !== i) })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedKey === 'about' && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                        <Field label="Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-navy">Body Paragraphs</span>
                                            <button type="button" onClick={() => setForm({ ...form, paragraphs: [...(form.paragraphs || []), ''] })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add paragraph</button>
                                        </div>
                                        {(form.paragraphs || []).map((p, i) => (
                                            <div key={i} className="flex gap-2 items-start">
                                                <textarea rows={2} className={inputCls} value={p} onChange={(e) => { const list = [...form.paragraphs]; list[i] = e.target.value; setForm({ ...form, paragraphs: list }); }} />
                                                <button type="button" onClick={() => setForm({ ...form, paragraphs: form.paragraphs.filter((_, idx) => idx !== i) })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                                            </div>
                                        ))}
                                    </div>
                                    <Field label="Highlighted Pull-Quote"><input className={inputCls} value={form.pullQuote || ''} onChange={(e) => setForm({ ...form, pullQuote: e.target.value })} /></Field>
                                    {renderMediaControl('imageMediaId', 'About Section Image', 'about')}
                                    <Field label="Image Alt Text"><input className={inputCls} value={form.imageAlt || ''} onChange={(e) => setForm({ ...form, imageAlt: e.target.value })} /></Field>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Image Badge Title"><input className={inputCls} value={form.badgeTitle || ''} onChange={(e) => setForm({ ...form, badgeTitle: e.target.value })} /></Field>
                                        <Field label="Image Badge Subtitle"><input className={inputCls} value={form.badgeSubtitle || ''} onChange={(e) => setForm({ ...form, badgeSubtitle: e.target.value })} /></Field>
                                    </div>
                                </div>
                            )}

                            {selectedKey === 'location' && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                        <Field label="Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    </div>
                                    <Field label="Subtitle"><textarea rows={3} className={inputCls} value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-navy">Location Highlights</span>
                                            <button type="button" onClick={() => setForm({ ...form, highlights: [...(form.highlights || []), { iconKey: 'MapPin', text: '' }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add highlight</button>
                                        </div>
                                        {(form.highlights || []).map((h, i) => (
                                            <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3 grid sm:grid-cols-12 gap-3 items-end">
                                                <div className="sm:col-span-5">
                                                    <IconPicker label="Icon" value={h.iconKey} onChange={(iconKey) => { const list = [...form.highlights]; list[i] = { ...list[i], iconKey }; setForm({ ...form, highlights: list }); }} />
                                                </div>
                                                <div className="sm:col-span-6">
                                                    <Field label="Text"><input className={inputCls} value={h.text} onChange={(e) => { const list = [...form.highlights]; list[i] = { ...list[i], text: e.target.value }; setForm({ ...form, highlights: list }); }} /></Field>
                                                </div>
                                                <div className="sm:col-span-1 flex justify-end pb-1">
                                                    <button type="button" onClick={() => setForm({ ...form, highlights: form.highlights.filter((_, idx) => idx !== i) })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Field label="Map Title"><input className={inputCls} value={form.mapTitle || ''} onChange={(e) => setForm({ ...form, mapTitle: e.target.value })} /></Field>
                                    <Field label="Google Maps Embed URL" hint="Must be an https://www.google.com/maps embed URL.">
                                        <input className={inputCls} value={form.mapEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} />
                                    </Field>
                                </div>
                            )}

                            {selectedKey === 'who_we_cater_to' && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                        <Field label="Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    </div>
                                    <Field label="Subtitle"><textarea rows={2} className={inputCls} value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-navy">Target Sectors / Industries</span>
                                            <button type="button" onClick={() => setForm({ ...form, sectors: [...(form.sectors || []), { label: '', order: (form.sectors?.length || 0) + 1 }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add sector</button>
                                        </div>
                                        {(form.sectors || []).map((s, i) => (
                                            <div key={i} className="flex gap-2">
                                                <input className={inputCls} value={s.label} onChange={(e) => { const list = [...form.sectors]; list[i] = { ...list[i], label: e.target.value, order: i + 1 }; setForm({ ...form, sectors: list }); }} />
                                                <button type="button" onClick={() => setForm({ ...form, sectors: form.sectors.filter((_, idx) => idx !== i) })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedKey === 'why_choose_us' && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                        <Field label="Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-navy">Reasons ({form.reasons?.length || 0})</span>
                                            <button type="button" onClick={() => setForm({ ...form, reasons: [...(form.reasons || []), { title: '', description: '', order: (form.reasons?.length || 0) + 1 }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-orange cursor-pointer"><Plus size={14} /> Add reason</button>
                                        </div>
                                        {(form.reasons || []).map((r, i) => (
                                            <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                                                <div className="flex gap-2">
                                                    <input className={inputCls} placeholder="Reason title" value={r.title} onChange={(e) => { const list = [...form.reasons]; list[i] = { ...list[i], title: e.target.value, order: i + 1 }; setForm({ ...form, reasons: list }); }} />
                                                    <button type="button" onClick={() => setForm({ ...form, reasons: form.reasons.filter((_, idx) => idx !== i) })} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={16} /></button>
                                                </div>
                                                <textarea rows={2} className={inputCls} placeholder="Description" value={r.description} onChange={(e) => { const list = [...form.reasons]; list[i] = { ...list[i], description: e.target.value, order: i + 1 }; setForm({ ...form, reasons: list }); }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {['workspaces', 'configurations', 'amenities', 'gallery', 'faq'].includes(selectedKey) && (
                                <div className="space-y-4">
                                    <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                    <Field label="Section Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    <Field label="Subtitle (optional)"><textarea rows={2} className={inputCls} value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
                                    {selectedKey === 'configurations' && (
                                        <Field label="Bottom Disclaimer"><textarea rows={2} className={inputCls} value={form.disclaimer || ''} onChange={(e) => setForm({ ...form, disclaimer: e.target.value })} /></Field>
                                    )}
                                </div>
                            )}

                            {selectedKey === 'contact' && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Eyebrow"><input className={inputCls} value={form.eyebrow || ''} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
                                        <Field label="Title"><input className={inputCls} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
                                    </div>
                                    <Field label="Subtitle"><textarea rows={2} className={inputCls} value={form.subtitle || ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <Field label="Custom Seat Option Label"><input className={inputCls} value={form.customOptionLabel || ''} onChange={(e) => setForm({ ...form, customOptionLabel: e.target.value })} /></Field>
                                        <Field label="Submit Button Label"><input className={inputCls} value={form.submitButtonLabel || ''} onChange={(e) => setForm({ ...form, submitButtonLabel: e.target.value })} /></Field>
                                    </div>
                                    <Field label="Success Message"><textarea rows={2} className={inputCls} value={form.successMessage || ''} onChange={(e) => setForm({ ...form, successMessage: e.target.value })} /></Field>
                                    <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                                        The office address comes from <strong>Site Settings</strong>, and seat dropdown options stay synced automatically with the <strong>Office Configurations</strong> section above.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <SavePublishBar
                        hasUnpublishedChanges={currentSec?.hasUnpublishedChanges}
                        saving={saving}
                        publishing={publishing}
                        previewing={previewing}
                        onSaveDraft={handleSaveDraft}
                        onPublish={handlePublish}
                        onPreview={handlePreview}
                    />

                    {selectedKey === 'workspaces' && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                            <WorkspacesPage embedded />
                        </div>
                    )}
                    {selectedKey === 'configurations' && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                            <ConfigurationsPage embedded />
                        </div>
                    )}
                    {selectedKey === 'amenities' && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                            <AmenitiesPage embedded />
                        </div>
                    )}
                    {selectedKey === 'gallery' && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                            <GalleryPage embedded />
                        </div>
                    )}
                    {selectedKey === 'faq' && (
                        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                            <FaqsPage embedded />
                        </div>
                    )}
                </div>
            </div>

            <MediaPickerModal
                open={picker.open}
                defaultFolder={picker.folder}
                selectedId={picker.field ? form?.[picker.field] : null}
                onSelect={(media) => {
                    setMediaMap((prev) => ({ ...prev, [media.id]: media }));
                    setForm((f) => ({ ...f, [picker.field]: media.id }));
                }}
                onClose={() => setPicker({ open: false, field: '', folder: 'general' })}
            />
        </div>
    );
}
