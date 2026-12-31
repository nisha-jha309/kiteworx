import SiteSettings from '../models/SiteSettings.js';
import PageSection from '../models/PageSection.js';
import Workspace from '../models/Workspace.js';
import OfficeConfiguration from '../models/OfficeConfiguration.js';
import Amenity from '../models/Amenity.js';
import GalleryCategory from '../models/GalleryCategory.js';
import GalleryItem from '../models/GalleryItem.js';
import Faq from '../models/Faq.js';
import Enquiry from '../models/Enquiry.js';
import MediaAsset from '../models/MediaAsset.js';
import ContentRevision from '../models/ContentRevision.js';
import {
    siteSettingsSchema,
    sectionPayloadSchemas,
    workspaceSchema,
    configurationSchema,
    amenitySchema,
    galleryCategorySchema,
    galleryItemSchema,
    faqSchema,
    reorderSchema,
} from '../validators/contentValidators.js';
import { slugify } from '../utils/sanitize.js';
import { SECTION_KEYS } from '../utils/constants.js';
import { serializeMediaAsset } from '../services/mediaStorage.js';
import { recordRevision } from '../services/revisionService.js';
import { invalidatePublicSiteCache } from '../services/contentCache.js';
import { issuePreviewToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const bumpContentVersion = async (adminId) => {
    await SiteSettings.findOneAndUpdate(
        { key: 'global' },
        { $inc: { contentVersion: 1 }, $set: { updatedBy: adminId } },
        { upsert: false }
    );
    invalidatePublicSiteCache();
};

const attachMediaPreview = async (items, field = 'imageMediaId') => {
    const ids = Array.from(
        new Set(
            items
                .flatMap((it) => [it[field], it.draftData?.[field]])
                .filter(Boolean)
                .map(String)
        )
    );
    const docs = ids.length ? await MediaAsset.find({ _id: { $in: ids } }).lean() : [];
    const map = new Map(docs.map((d) => [String(d._id), serializeMediaAsset(d)]));
    return items.map((it) => ({
        ...it,
        imageMedia: it[field] ? map.get(String(it[field])) || null : null,
        draftImageMedia: it.draftData?.[field] ? map.get(String(it.draftData[field])) || null : null,
    }));
};

// ── Dashboard Overview ──────────────────────────────────────────────────────
export const getOverview = async (req, res, next) => {
    try {
        const [
            settings,
            sectionsUnpub,
            workspacesCount,
            configsCount,
            amenitiesCount,
            galleryCount,
            faqsCount,
            enquiriesTotal,
            enquiriesNew,
            recentEnquiries,
            mediaAgg,
            recentRevisions,
        ] = await Promise.all([
            SiteSettings.findOne({ key: 'global' }).select('contentVersion hasUnpublishedChanges publishedAt').lean(),
            PageSection.countDocuments({ hasUnpublishedChanges: true }),
            Workspace.countDocuments({ status: { $ne: 'archived' } }),
            OfficeConfiguration.countDocuments({ status: { $ne: 'archived' } }),
            Amenity.countDocuments({ status: { $ne: 'archived' } }),
            GalleryItem.countDocuments({ status: { $ne: 'archived' } }),
            Faq.countDocuments({ status: { $ne: 'archived' } }),
            Enquiry.countDocuments(),
            Enquiry.countDocuments({ status: 'new' }),
            Enquiry.find().sort({ createdAt: -1 }).limit(5).select('fullName companyName workstationsRequired status createdAt').lean(),
            MediaAsset.aggregate([
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 },
                        totalBytes: {
                            $sum: {
                                $add: [
                                    { $ifNull: ['$variants.thumb.sizeBytes', 0] },
                                    { $ifNull: ['$variants.md.sizeBytes', 0] },
                                    { $ifNull: ['$variants.lg.sizeBytes', 0] },
                                ],
                            },
                        },
                    },
                },
            ]),
            ContentRevision.find().sort({ createdAt: -1 }).limit(6).populate('createdBy', 'name email').lean(),
        ]);

        const unpublishedItems = await Promise.all([
            Workspace.countDocuments({ hasUnpublishedChanges: true, status: { $ne: 'archived' } }),
            OfficeConfiguration.countDocuments({ hasUnpublishedChanges: true, status: { $ne: 'archived' } }),
            Amenity.countDocuments({ hasUnpublishedChanges: true, status: { $ne: 'archived' } }),
            GalleryItem.countDocuments({ hasUnpublishedChanges: true, status: { $ne: 'archived' } }),
            Faq.countDocuments({ hasUnpublishedChanges: true, status: { $ne: 'archived' } }),
        ]);

        const unpublishedTotal =
            (settings?.hasUnpublishedChanges ? 1 : 0) +
            sectionsUnpub +
            unpublishedItems.reduce((a, b) => a + b, 0);

        res.json({
            success: true,
            data: {
                contentVersion: settings?.contentVersion || 1,
                lastPublishedAt: settings?.publishedAt || null,
                unpublishedChangesCount: unpublishedTotal,
                counts: {
                    workspaces: workspacesCount,
                    configurations: configsCount,
                    amenities: amenitiesCount,
                    galleryItems: galleryCount,
                    faqs: faqsCount,
                    enquiriesTotal,
                    enquiriesNew,
                    mediaFiles: mediaAgg[0]?.count || 0,
                    mediaBytes: mediaAgg[0]?.totalBytes || 0,
                },
                recentEnquiries,
                recentRevisions,
            },
        });
    } catch (err) {
        next(err);
    }
};

// ── Preview Token ───────────────────────────────────────────────────────────
export const createPreviewToken = async (req, res, next) => {
    try {
        const token = issuePreviewToken(req.admin._id);
        res.json({ success: true, data: { token, expiresInSeconds: 600 } });
    } catch (err) {
        next(err);
    }
};

// ── Site Settings ───────────────────────────────────────────────────────────
export const getSettingsAdmin = async (req, res, next) => {
    try {
        const doc = await SiteSettings.findOne({ key: 'global' }).lean();
        if (!doc) throw new AppError('Site settings not seeded yet. Run seed:content.', 404, 'NOT_SEEDED');

        const ids = [
            doc.draftData?.branding?.logoMediaId,
            doc.draftData?.branding?.faviconMediaId,
            doc.draftData?.seo?.ogImageMediaId,
        ].filter(Boolean);
        const mediaDocs = ids.length ? await MediaAsset.find({ _id: { $in: ids } }).lean() : [];
        const mediaMap = new Map(mediaDocs.map((m) => [String(m._id), serializeMediaAsset(m)]));

        res.json({ success: true, data: { ...doc, mediaMap: Object.fromEntries(mediaMap) } });
    } catch (err) {
        next(err);
    }
};

export const saveSettingsDraft = async (req, res, next) => {
    try {
        const parsed = siteSettingsSchema.parse(req.body);
        const doc = await SiteSettings.findOneAndUpdate(
            { key: 'global' },
            {
                $set: {
                    draftData: parsed,
                    hasUnpublishedChanges: true,
                    updatedBy: req.admin._id,
                },
            },
            { new: true }
        );
        if (!doc) throw new AppError('Site settings not seeded yet.', 404, 'NOT_SEEDED');

        await recordRevision({
            entityType: 'site_settings',
            entityId: 'global',
            entityLabel: 'Site Settings & SEO',
            action: 'save_draft',
            snapshot: parsed,
            userId: req.admin._id,
        });

        res.json({ success: true, data: doc, message: 'Settings draft saved.' });
    } catch (err) {
        next(err);
    }
};

export const publishSettings = async (req, res, next) => {
    try {
        const doc = await SiteSettings.findOne({ key: 'global' });
        if (!doc) throw new AppError('Site settings not seeded yet.', 404, 'NOT_SEEDED');

        doc.publishedData = doc.draftData;
        doc.hasUnpublishedChanges = false;
        doc.contentVersion = (doc.contentVersion || 1) + 1;
        doc.publishedAt = new Date();
        doc.publishedBy = req.admin._id;
        doc.updatedBy = req.admin._id;
        await doc.save();

        await recordRevision({
            entityType: 'site_settings',
            entityId: 'global',
            entityLabel: 'Site Settings & SEO',
            action: 'publish',
            snapshot: doc.publishedData,
            userId: req.admin._id,
        });
        invalidatePublicSiteCache();

        res.json({ success: true, data: doc, message: 'Site settings published.' });
    } catch (err) {
        next(err);
    }
};

// ── Page Sections ───────────────────────────────────────────────────────────
export const listSectionsAdmin = async (req, res, next) => {
    try {
        const sections = await PageSection.find().sort({ displayOrder: 1 }).lean();
        const mediaIds = sections
            .flatMap((s) => [s.draftData?.backgroundMediaId, s.draftData?.imageMediaId, s.publishedData?.backgroundMediaId, s.publishedData?.imageMediaId])
            .filter(Boolean);
        const mediaDocs = mediaIds.length ? await MediaAsset.find({ _id: { $in: mediaIds } }).lean() : [];
        const mediaMap = Object.fromEntries(mediaDocs.map((m) => [String(m._id), serializeMediaAsset(m)]));

        res.json({ success: true, data: sections, mediaMap });
    } catch (err) {
        next(err);
    }
};

export const saveSectionDraft = async (req, res, next) => {
    try {
        const { key } = req.params;
        if (!SECTION_KEYS.includes(key)) throw new AppError('Invalid section key.', 400, 'INVALID_SECTION');

        const validator = sectionPayloadSchemas[key];
        const parsed = validator.parse(req.body);

        const doc = await PageSection.findOneAndUpdate(
            { sectionKey: key },
            {
                $set: {
                    draftData: parsed,
                    hasUnpublishedChanges: true,
                    updatedBy: req.admin._id,
                },
            },
            { new: true }
        );
        if (!doc) throw new AppError('Section not found.', 404, 'NOT_FOUND');

        await recordRevision({
            entityType: 'page_section',
            entityId: key,
            entityLabel: doc.label,
            action: 'save_draft',
            snapshot: parsed,
            userId: req.admin._id,
        });

        res.json({ success: true, data: doc, message: `${doc.label} draft saved.` });
    } catch (err) {
        next(err);
    }
};

export const publishSection = async (req, res, next) => {
    try {
        const { key } = req.params;
        const doc = await PageSection.findOne({ sectionKey: key });
        if (!doc) throw new AppError('Section not found.', 404, 'NOT_FOUND');

        doc.publishedData = doc.draftData;
        doc.hasUnpublishedChanges = false;
        doc.publishedAt = new Date();
        doc.publishedBy = req.admin._id;
        doc.updatedBy = req.admin._id;
        await doc.save();

        await recordRevision({
            entityType: 'page_section',
            entityId: key,
            entityLabel: doc.label,
            action: 'publish',
            snapshot: doc.publishedData,
            userId: req.admin._id,
        });
        await bumpContentVersion(req.admin._id);

        res.json({ success: true, data: doc, message: `${doc.label} published.` });
    } catch (err) {
        next(err);
    }
};

export const toggleSectionVisibility = async (req, res, next) => {
    try {
        const { key } = req.params;
        const isVisible = Boolean(req.body.isVisible);
        const doc = await PageSection.findOneAndUpdate(
            { sectionKey: key },
            { $set: { isVisible, updatedBy: req.admin._id } },
            { new: true }
        );
        if (!doc) throw new AppError('Section not found.', 404, 'NOT_FOUND');

        await bumpContentVersion(req.admin._id);
        res.json({ success: true, data: doc, message: `${doc.label} is now ${isVisible ? 'visible' : 'hidden'}.` });
    } catch (err) {
        next(err);
    }
};

export const reorderSections = async (req, res, next) => {
    try {
        const { ids } = reorderSchema.parse(req.body);
        const ops = ids.map((sectionKey, idx) => ({
            updateOne: {
                filter: { sectionKey },
                update: { $set: { displayOrder: idx + 1, updatedBy: req.admin._id } },
            },
        }));
        await PageSection.bulkWrite(ops);
        await bumpContentVersion(req.admin._id);

        const sections = await PageSection.find().sort({ displayOrder: 1 }).lean();
        res.json({ success: true, data: sections, message: 'Section order updated.' });
    } catch (err) {
        next(err);
    }
};

// ── Helper Factory for Ordered CMS Collections ──────────────────────────────
const createCollectionHandlers = ({ Model, schema, entityType, labelField, hasMedia = false, preSave = null }) => ({
    list: async (req, res, next) => {
        try {
            const query = {};
            if (req.query.status && ['draft', 'published', 'archived'].includes(req.query.status)) {
                query.status = req.query.status;
            } else {
                query.status = { $ne: 'archived' };
            }
            if (req.query.categoryId && /^[a-fA-F0-9]{24}$/.test(String(req.query.categoryId))) {
                query.categoryId = req.query.categoryId;
            }
            if (req.query.search) {
                const escaped = String(req.query.search).trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                query[labelField] = { $regex: escaped, $options: 'i' };
            }

            let items = await Model.find(query).sort({ displayOrder: 1, createdAt: 1 }).lean();
            if (hasMedia) items = await attachMediaPreview(items);

            res.json({ success: true, data: items });
        } catch (err) {
            next(err);
        }
    },

    create: async (req, res, next) => {
        try {
            const parsed = schema.parse(req.body);
            if (parsed.displayOrder === undefined) {
                const last = await Model.findOne().sort({ displayOrder: -1 }).select('displayOrder').lean();
                parsed.displayOrder = (last?.displayOrder || 0) + 1;
            }
            if (entityType === 'workspace' && !parsed.slug) {
                parsed.slug = `${slugify(parsed.title)}-${Date.now().toString(36).slice(-4)}`;
            }
            if (preSave) await preSave(parsed, null);

            const status = parsed.status || 'published';
            const doc = await Model.create({
                ...parsed,
                status,
                hasUnpublishedChanges: status === 'draft',
                draftData: null,
                publishedAt: status === 'published' ? new Date() : undefined,
                updatedBy: req.admin._id,
            });

            await recordRevision({
                entityType,
                entityId: doc._id,
                entityLabel: String(doc[labelField] || ''),
                action: status === 'published' ? 'publish' : 'save_draft',
                snapshot: doc.toObject(),
                userId: req.admin._id,
            });
            await bumpContentVersion(req.admin._id);

            const [out] = hasMedia ? await attachMediaPreview([doc.toObject()]) : [doc.toObject()];
            res.status(201).json({ success: true, data: out, message: 'Created successfully.' });
        } catch (err) {
            next(err);
        }
    },

    update: async (req, res, next) => {
        try {
            const saveAsDraft = req.query.mode === 'draft';
            const parsed = schema.parse(req.body);
            const existing = await Model.findById(req.params.id);
            if (!existing) throw new AppError('Item not found.', 404, 'NOT_FOUND');

            if (preSave) await preSave(parsed, existing._id);

            if (saveAsDraft && existing.status === 'published') {
                existing.draftData = parsed;
                existing.hasUnpublishedChanges = true;
                existing.updatedBy = req.admin._id;
                await existing.save();

                await recordRevision({
                    entityType,
                    entityId: existing._id,
                    entityLabel: String(parsed[labelField] || existing[labelField] || ''),
                    action: 'save_draft',
                    snapshot: parsed,
                    userId: req.admin._id,
                });
            } else {
                Object.assign(existing, parsed);
                existing.draftData = null;
                existing.hasUnpublishedChanges = existing.status === 'draft';
                if (existing.status === 'published') existing.publishedAt = new Date();
                existing.updatedBy = req.admin._id;
                await existing.save();

                await recordRevision({
                    entityType,
                    entityId: existing._id,
                    entityLabel: String(existing[labelField] || ''),
                    action: existing.status === 'published' ? 'publish' : 'save_draft',
                    snapshot: existing.toObject(),
                    userId: req.admin._id,
                });
                await bumpContentVersion(req.admin._id);
            }

            const [out] = hasMedia ? await attachMediaPreview([existing.toObject()]) : [existing.toObject()];
            res.json({
                success: true,
                data: out,
                message: saveAsDraft ? 'Draft saved.' : 'Changes published.',
            });
        } catch (err) {
            next(err);
        }
    },

    publish: async (req, res, next) => {
        try {
            const existing = await Model.findById(req.params.id);
            if (!existing) throw new AppError('Item not found.', 404, 'NOT_FOUND');

            if (existing.draftData) {
                if (preSave) await preSave(existing.draftData, existing._id);
                Object.assign(existing, existing.draftData);
                existing.draftData = null;
            }
            existing.status = 'published';
            existing.hasUnpublishedChanges = false;
            existing.publishedAt = new Date();
            existing.updatedBy = req.admin._id;
            await existing.save();

            await recordRevision({
                entityType,
                entityId: existing._id,
                entityLabel: String(existing[labelField] || ''),
                action: 'publish',
                snapshot: existing.toObject(),
                userId: req.admin._id,
            });
            await bumpContentVersion(req.admin._id);

            const [out] = hasMedia ? await attachMediaPreview([existing.toObject()]) : [existing.toObject()];
            res.json({ success: true, data: out, message: 'Published.' });
        } catch (err) {
            next(err);
        }
    },

    unpublish: async (req, res, next) => {
        try {
            const existing = await Model.findByIdAndUpdate(
                req.params.id,
                { $set: { status: 'draft', hasUnpublishedChanges: true, updatedBy: req.admin._id } },
                { new: true }
            );
            if (!existing) throw new AppError('Item not found.', 404, 'NOT_FOUND');

            await bumpContentVersion(req.admin._id);
            res.json({ success: true, data: existing, message: 'Moved to draft.' });
        } catch (err) {
            next(err);
        }
    },

    remove: async (req, res, next) => {
        try {
            const deleted = await Model.findByIdAndDelete(req.params.id);
            if (!deleted) throw new AppError('Item not found.', 404, 'NOT_FOUND');
            await bumpContentVersion(req.admin._id);
            res.json({ success: true, message: 'Deleted permanently.' });
        } catch (err) {
            next(err);
        }
    },

    reorder: async (req, res, next) => {
        try {
            const { ids } = reorderSchema.parse(req.body);
            const ops = ids.map((id, idx) => ({
                updateOne: {
                    filter: { _id: id },
                    update: { $set: { displayOrder: idx + 1, updatedBy: req.admin._id } },
                },
            }));
            await Model.bulkWrite(ops);
            await bumpContentVersion(req.admin._id);
            res.json({ success: true, message: 'Order updated.' });
        } catch (err) {
            next(err);
        }
    },
});

export const workspacesAdmin = createCollectionHandlers({
    Model: Workspace,
    schema: workspaceSchema,
    entityType: 'workspace',
    labelField: 'title',
    hasMedia: true,
});

export const configurationsAdmin = createCollectionHandlers({
    Model: OfficeConfiguration,
    schema: configurationSchema,
    entityType: 'office_configuration',
    labelField: 'label',
    preSave: async (parsed, currentId) => {
        if (parsed.isDefaultSelected) {
            const filter = currentId ? { _id: { $ne: currentId } } : {};
            await OfficeConfiguration.updateMany(filter, { $set: { isDefaultSelected: false } });
        }
    },
});

export const amenitiesAdmin = createCollectionHandlers({
    Model: Amenity,
    schema: amenitySchema,
    entityType: 'amenity',
    labelField: 'title',
});

export const galleryItemsAdmin = createCollectionHandlers({
    Model: GalleryItem,
    schema: galleryItemSchema,
    entityType: 'gallery_item',
    labelField: 'title',
    hasMedia: true,
    preSave: async (parsed) => {
        const exists = await GalleryCategory.exists({ _id: parsed.categoryId });
        if (!exists) throw new AppError('Selected gallery category does not exist.', 400, 'INVALID_CATEGORY');
    },
});

export const faqsAdmin = createCollectionHandlers({
    Model: Faq,
    schema: faqSchema,
    entityType: 'faq',
    labelField: 'question',
});

// ── Gallery Categories ──────────────────────────────────────────────────────
export const listGalleryCategories = async (req, res, next) => {
    try {
        const [cats, countsAgg] = await Promise.all([
            GalleryCategory.find().sort({ displayOrder: 1, name: 1 }).lean(),
            GalleryItem.aggregate([
                { $match: { status: { $ne: 'archived' } } },
                { $group: { _id: '$categoryId', count: { $sum: 1 } } },
            ]),
        ]);
        const countMap = new Map(countsAgg.map((c) => [String(c._id), c.count]));
        res.json({
            success: true,
            data: cats.map((c) => ({ ...c, itemCount: countMap.get(String(c._id)) || 0 })),
        });
    } catch (err) {
        next(err);
    }
};

export const createGalleryCategory = async (req, res, next) => {
    try {
        const parsed = galleryCategorySchema.parse(req.body);
        const slug = slugify(parsed.slug || parsed.name);
        if (!slug) throw new AppError('Invalid category name.', 400, 'INVALID_NAME');
        if (slug === 'all') throw new AppError('"All" is reserved by the gallery filter.', 400, 'RESERVED_NAME');

        const last = await GalleryCategory.findOne().sort({ displayOrder: -1 }).select('displayOrder').lean();
        const cat = await GalleryCategory.create({
            name: parsed.name,
            slug,
            displayOrder: parsed.displayOrder ?? (last?.displayOrder || 0) + 1,
            isActive: parsed.isActive ?? true,
        });
        await bumpContentVersion(req.admin._id);
        res.status(201).json({ success: true, data: cat, message: 'Category created.' });
    } catch (err) {
        next(err);
    }
};

export const updateGalleryCategory = async (req, res, next) => {
    try {
        const parsed = galleryCategorySchema.parse(req.body);
        const slug = slugify(parsed.slug || parsed.name);
        if (slug === 'all') throw new AppError('"All" is reserved by the gallery filter.', 400, 'RESERVED_NAME');

        const cat = await GalleryCategory.findByIdAndUpdate(
            req.params.id,
            { $set: { name: parsed.name, slug, isActive: parsed.isActive } },
            { new: true, runValidators: true }
        );
        if (!cat) throw new AppError('Category not found.', 404, 'NOT_FOUND');
        await bumpContentVersion(req.admin._id);
        res.json({ success: true, data: cat, message: 'Category updated.' });
    } catch (err) {
        next(err);
    }
};

export const deleteGalleryCategory = async (req, res, next) => {
    try {
        const count = await GalleryItem.countDocuments({
            categoryId: req.params.id,
            status: { $ne: 'archived' },
        });
        if (count > 0) {
            return res.status(409).json({
                success: false,
                code: 'CATEGORY_IN_USE',
                message: `Cannot delete category while ${count} gallery photo(s) belong to it. Reassign or delete those photos first.`,
            });
        }
        const deleted = await GalleryCategory.findByIdAndDelete(req.params.id);
        if (!deleted) throw new AppError('Category not found.', 404, 'NOT_FOUND');
        await bumpContentVersion(req.admin._id);
        res.json({ success: true, message: 'Category deleted.' });
    } catch (err) {
        next(err);
    }
};

export const reorderGalleryCategories = async (req, res, next) => {
    try {
        const { ids } = reorderSchema.parse(req.body);
        await GalleryCategory.bulkWrite(
            ids.map((id, idx) => ({
                updateOne: { filter: { _id: id }, update: { $set: { displayOrder: idx + 1 } } },
            }))
        );
        await bumpContentVersion(req.admin._id);
        res.json({ success: true, message: 'Category order updated.' });
    } catch (err) {
        next(err);
    }
};

// ── Revisions & Restore ─────────────────────────────────────────────────────
export const listRevisions = async (req, res, next) => {
    try {
        const query = {};
        if (req.query.entityType) query.entityType = String(req.query.entityType);
        if (req.query.entityId) query.entityId = String(req.query.entityId);

        const revisions = await ContentRevision.find(query)
            .sort({ createdAt: -1 })
            .limit(60)
            .populate('createdBy', 'name email')
            .lean();

        res.json({ success: true, data: revisions });
    } catch (err) {
        next(err);
    }
};

export const restoreRevision = async (req, res, next) => {
    try {
        const rev = await ContentRevision.findById(req.params.id).lean();
        if (!rev) throw new AppError('Revision not found.', 404, 'NOT_FOUND');

        if (rev.entityType === 'site_settings') {
            await SiteSettings.findOneAndUpdate(
                { key: 'global' },
                { $set: { draftData: rev.snapshot, hasUnpublishedChanges: true, updatedBy: req.admin._id } }
            );
        } else if (rev.entityType === 'page_section') {
            await PageSection.findOneAndUpdate(
                { sectionKey: rev.entityId },
                { $set: { draftData: rev.snapshot, hasUnpublishedChanges: true, updatedBy: req.admin._id } }
            );
        } else {
            const map = {
                workspace: Workspace,
                office_configuration: OfficeConfiguration,
                amenity: Amenity,
                gallery_item: GalleryItem,
                faq: Faq,
            };
            const Model = map[rev.entityType];
            if (!Model) throw new AppError('Unsupported entity type.', 400, 'INVALID_ENTITY');
            const copy = { ...rev.snapshot };
            delete copy._id;
            delete copy.createdAt;
            delete copy.updatedAt;
            delete copy.__v;
            await Model.findByIdAndUpdate(rev.entityId, {
                $set: { draftData: copy, hasUnpublishedChanges: true, updatedBy: req.admin._id },
            });
        }

        await recordRevision({
            entityType: rev.entityType,
            entityId: rev.entityId,
            entityLabel: rev.entityLabel,
            action: 'restore',
            snapshot: rev.snapshot,
            userId: req.admin._id,
        });

        res.json({ success: true, message: 'Revision restored to draft. Review and publish when ready.' });
    } catch (err) {
        next(err);
    }
};

export const publishAllDrafts = async (req, res, next) => {
    try {
        const now = new Date();
        const settings = await SiteSettings.findOne({ key: 'global' });
        if (settings?.hasUnpublishedChanges) {
            settings.publishedData = settings.draftData;
            settings.hasUnpublishedChanges = false;
            settings.publishedAt = now;
            settings.publishedBy = req.admin._id;
            await settings.save();
        }

        const dirtySections = await PageSection.find({ hasUnpublishedChanges: true });
        for (const sec of dirtySections) {
            sec.publishedData = sec.draftData;
            sec.hasUnpublishedChanges = false;
            sec.publishedAt = now;
            sec.publishedBy = req.admin._id;
            await sec.save();
        }

        for (const Model of [Workspace, OfficeConfiguration, Amenity, GalleryItem, Faq]) {
            const dirtyItems = await Model.find({ hasUnpublishedChanges: true, status: { $ne: 'archived' } });
            for (const item of dirtyItems) {
                if (item.draftData) {
                    Object.assign(item, item.draftData);
                    item.draftData = null;
                }
                item.status = 'published';
                item.hasUnpublishedChanges = false;
                item.publishedAt = now;
                await item.save();
            }
        }

        await bumpContentVersion(req.admin._id);
        res.json({ success: true, message: 'All draft changes published to the live website.' });
    } catch (err) {
        next(err);
    }
};
