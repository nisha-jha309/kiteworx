import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Loader2, X, ImagePlus } from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../../services/api';
import { useToast } from '../../components/admin/Toast';
import MediaPickerModal from '../../components/admin/MediaPickerModal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

export default function GalleryPage({ embedded = false }) {
    const toast = useToast();
    const [tab, setTab] = useState('items');
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filterCat, setFilterCat] = useState('all');
    const [loading, setLoading] = useState(true);

    const [itemModal, setItemModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [itemForm, setItemForm] = useState({ title: '', categoryId: '', imageMediaId: null, imageAlt: '', status: 'published' });
    const [previewMedia, setPreviewMedia] = useState(null);
    const [pickerOpen, setPickerOpen] = useState(false);

    const [catModal, setCatModal] = useState(false);
    const [editingCat, setEditingCat] = useState(null);
    const [catForm, setCatForm] = useState({ name: '', isActive: true });

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [catRes, itemRes] = await Promise.all([
                adminApi.get('/admin/gallery-categories'),
                adminApi.get('/admin/gallery-items'),
            ]);
            setCategories(catRes.data?.data || []);
            setItems(itemRes.data?.data || []);
        } catch {
            toast.error('Could not load gallery.');
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => { load(); }, [load]);

    const visibleItems = filterCat === 'all' ? items : items.filter((i) => String(i.categoryId) === filterCat);
    const catNameMap = new Map(categories.map((c) => [String(c._id), c.name]));

    const openNewItem = () => {
        setEditingItem(null);
        setItemForm({ title: '', categoryId: categories[0]?._id || '', imageMediaId: null, imageAlt: '', status: 'published' });
        setPreviewMedia(null);
        setItemModal(true);
    };

    const openEditItem = (item) => {
        setEditingItem(item);
        setItemForm({
            title: item.title,
            categoryId: String(item.categoryId),
            imageMediaId: item.imageMediaId || null,
            imageAlt: item.imageAlt || '',
            status: item.status,
        });
        setPreviewMedia(item.imageMedia || null);
        setItemModal(true);
    };

    const saveItem = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingItem) {
                await adminApi.put(`/admin/gallery-items/${editingItem._id}`, itemForm);
                toast.success('Gallery photo updated.');
            } else {
                await adminApi.post('/admin/gallery-items', itemForm);
                toast.success('Gallery photo added.');
            }
            setItemModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed.');
        } finally {
            setSaving(false);
        }
    };

    const saveCat = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingCat) {
                await adminApi.put(`/admin/gallery-categories/${editingCat._id}`, catForm);
                toast.success('Category updated.');
            } else {
                await adminApi.post('/admin/gallery-categories', catForm);
                toast.success('Category created.');
            }
            setCatModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed.');
        } finally {
            setSaving(false);
        }
    };

    const moveItem = async (idx, dir) => {
        const next = [...items];
        const target = idx + dir;
        if (target < 0 || target >= next.length) return;
        [next[idx], next[target]] = [next[target], next[idx]];
        setItems(next);
        try {
            await adminApi.patch('/admin/gallery-items/reorder', { ids: next.map((x) => x._id) });
            toast.success('Order updated.');
        } catch {
            load();
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            if (deleteTarget.kind === 'cat') {
                await adminApi.delete(`/admin/gallery-categories/${deleteTarget.doc._id}`);
                toast.success('Category deleted.');
            } else {
                await adminApi.delete(`/admin/gallery-items/${deleteTarget.doc._id}`);
                toast.success('Photo deleted.');
            }
            setDeleteTarget(null);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed.');
        }
    };

    return (
        <div className={embedded ? 'space-y-4' : 'space-y-6'}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    {embedded ? (
                        <h3 className="text-base font-bold text-navy">Gallery Photos &amp; Categories</h3>
                    ) : (
                        <h1 className="text-2xl font-bold text-navy">Gallery</h1>
                    )}
                    <p className="text-sm text-slate-500">Manage gallery photos and filter categories shown on the website.</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex rounded-lg bg-slate-200/70 p-1 text-xs font-semibold">
                        <button type="button" onClick={() => setTab('items')} className={`px-3 py-1.5 rounded-md cursor-pointer ${tab === 'items' ? 'bg-white text-navy shadow-xs' : 'text-slate-600'}`}>Photos ({items.length})</button>
                        <button type="button" onClick={() => setTab('categories')} className={`px-3 py-1.5 rounded-md cursor-pointer ${tab === 'categories' ? 'bg-white text-navy shadow-xs' : 'text-slate-600'}`}>Categories ({categories.length})</button>
                    </div>
                    {tab === 'items' ? (
                        <button type="button" onClick={openNewItem} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                            <Plus size={16} /> Add Photo
                        </button>
                    ) : (
                        <button type="button" onClick={() => { setEditingCat(null); setCatForm({ name: '', isActive: true }); setCatModal(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer">
                            <Plus size={16} /> Add Category
                        </button>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange" size={28} /></div>
            ) : tab === 'items' ? (
                <>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setFilterCat('all')} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${filterCat === 'all' ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>All</button>
                        {categories.map((cat) => (
                            <button key={cat._id} type="button" onClick={() => setFilterCat(String(cat._id))} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${filterCat === String(cat._id) ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {visibleItems.map((item) => {
                            const realIdx = items.findIndex((x) => x._id === item._id);
                            return (
                                <div key={item._id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                                    <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                                        {item.imageMedia ? (
                                            <img src={resolveMediaUrl(item.imageMedia.variants?.md?.url || item.imageMedia.url)} alt={item.imageAlt || item.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300"><ImagePlus size={28} /></div>
                                        )}
                                        <span className="absolute top-2.5 left-2.5 rounded-full bg-navy/85 text-white px-2.5 py-0.5 text-[11px] font-semibold">
                                            {catNameMap.get(String(item.categoryId)) || 'Category'}
                                        </span>
                                    </div>
                                    <div className="p-4 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-navy truncate">{item.title}</p>
                                            <p className="text-[11px] capitalize text-slate-500">{item.status}</p>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            {filterCat === 'all' && (
                                                <>
                                                    <button type="button" onClick={() => moveItem(realIdx, -1)} disabled={realIdx === 0} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp size={14} /></button>
                                                    <button type="button" onClick={() => moveItem(realIdx, 1)} disabled={realIdx === items.length - 1} className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown size={14} /></button>
                                                </>
                                            )}
                                            <button type="button" onClick={() => openEditItem(item)} className="p-1.5 rounded hover:bg-slate-100 text-navy cursor-pointer"><Pencil size={15} /></button>
                                            <button type="button" onClick={() => setDeleteTarget({ kind: 'item', doc: item })} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                    {categories.map((cat) => (
                        <div key={cat._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                            <div>
                                <p className="font-semibold text-navy">{cat.name}</p>
                                <p className="text-xs text-slate-500">{cat.itemCount || 0} photo(s) · {cat.isActive ? 'Active' : 'Hidden'}</p>
                            </div>
                            <div className="flex gap-1">
                                <button type="button" onClick={() => { setEditingCat(cat); setCatForm({ name: cat.name, isActive: cat.isActive }); setCatModal(true); }} className="p-2 rounded hover:bg-slate-100 text-navy cursor-pointer"><Pencil size={15} /></button>
                                <button type="button" onClick={() => setDeleteTarget({ kind: 'cat', doc: cat })} className="p-2 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {itemModal && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setItemModal(false)}>
                    <form onSubmit={saveItem} className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-navy">{editingItem ? 'Edit Photo' : 'Add Gallery Photo'}</h2>
                            <button type="button" onClick={() => setItemModal(false)} className="p-1 text-slate-400"><X size={20} /></button>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Title *</label>
                            <input required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={itemForm.title} onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Category *</label>
                            <select required value={itemForm.categoryId} onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                                <option value="">Select category…</option>
                                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Image</label>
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
                            <label className="block text-xs font-semibold text-navy mb-1">Alt Text</label>
                            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={itemForm.imageAlt} onChange={(e) => setItemForm({ ...itemForm, imageAlt: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Status</label>
                            <select value={itemForm.status} onChange={(e) => setItemForm({ ...itemForm, status: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                                <option value="published">Published (Live)</option>
                                <option value="draft">Draft (Hidden)</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                            <button type="button" onClick={() => setItemModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
                            <button type="submit" disabled={saving} className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white cursor-pointer">{saving ? 'Saving…' : 'Save'}</button>
                        </div>
                    </form>
                </div>
            )}

            {catModal && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy-dark/60 p-4" onClick={() => setCatModal(false)}>
                    <form onSubmit={saveCat} className="w-full max-w-sm rounded-2xl bg-white shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold text-navy">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1">Name *</label>
                            <input required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-navy">
                            <input type="checkbox" className="accent-orange" checked={catForm.isActive} onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })} />
                            Visible in filter bar
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setCatModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
                            <button type="submit" disabled={saving} className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white cursor-pointer">Save</button>
                        </div>
                    </form>
                </div>
            )}

            <MediaPickerModal
                open={pickerOpen}
                defaultFolder="gallery"
                selectedId={itemForm.imageMediaId}
                onSelect={(m) => { setItemForm((f) => ({ ...f, imageMediaId: m.id, imageAlt: f.imageAlt || m.altText || f.title })); setPreviewMedia(m); }}
                onClose={() => setPickerOpen(false)}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title={deleteTarget?.kind === 'cat' ? 'Delete category?' : 'Delete gallery photo?'}
                message={deleteTarget?.kind === 'cat' ? `Delete "${deleteTarget.doc.name}"? Categories with photos cannot be deleted.` : `Remove "${deleteTarget?.doc?.title}" from the gallery?`}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
