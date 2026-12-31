import SiteSettings from '../models/SiteSettings.js';
import PageSection from '../models/PageSection.js';
import Workspace from '../models/Workspace.js';
import OfficeConfiguration from '../models/OfficeConfiguration.js';
import Amenity from '../models/Amenity.js';
import GalleryCategory from '../models/GalleryCategory.js';
import GalleryItem from '../models/GalleryItem.js';
import Faq from '../models/Faq.js';
import MediaAsset from '../models/MediaAsset.js';
import { serializePublicMedia } from '../services/mediaStorage.js';
import { getCachedPublicSite, setCachedPublicSite } from '../services/contentCache.js';
import { verifyPreviewToken } from '../middleware/auth.js';

const collectMediaIds = (data) => {
    const ids = new Set();
    const visit = (val, key = '') => {
        if (!val) return;
        if (typeof val === 'string' && key.toLowerCase().endsWith('mediaid') && /^[a-fA-F0-9]{24}$/.test(val)) {
            ids.add(val);
            return;
        }
        if (Array.isArray(val)) {
            val.forEach((item) => visit(item));
            return;
        }
        if (typeof val === 'object') {
            for (const [k, v] of Object.entries(val)) {
                if (k.toLowerCase().endsWith('mediaid') && v) {
                    const str = String(v);
                    if (/^[a-fA-F0-9]{24}$/.test(str)) ids.add(str);
                } else {
                    visit(v, k);
                }
            }
        }
    };
    visit(data);
    return Array.from(ids);
};

export const getPublicSite = async (req, res, next) => {
    try {
        const previewToken = typeof req.query.previewToken === 'string' ? req.query.previewToken : '';
        const isPreview = Boolean(previewToken && verifyPreviewToken(previewToken));

        const settingsDoc = await SiteSettings.findOne({ key: 'global' }).lean();
        const currentVersion = settingsDoc?.contentVersion || 1;

        if (!isPreview) {
            const etag = `"kwx-v${currentVersion}"`;
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('ETag', etag);
            if (req.headers['if-none-match'] === etag) {
                return res.status(304).end();
            }
            const cached = getCachedPublicSite(currentVersion);
            if (cached) {
                return res.json({ success: true, isPreview: false, data: cached });
            }
        } else {
            res.setHeader('Cache-Control', 'no-store');
        }

        const itemFilter = isPreview
            ? { status: { $ne: 'archived' } }
            : { status: 'published' };

        const [
            sectionsRaw,
            workspacesRaw,
            configurationsRaw,
            amenitiesRaw,
            galleryCategoriesRaw,
            galleryItemsRaw,
            faqsRaw,
        ] = await Promise.all([
            PageSection.find(isPreview ? {} : { isVisible: true }).sort({ displayOrder: 1 }).lean(),
            Workspace.find(itemFilter).sort({ displayOrder: 1 }).lean(),
            OfficeConfiguration.find(itemFilter).sort({ displayOrder: 1 }).lean(),
            Amenity.find(itemFilter).sort({ displayOrder: 1 }).lean(),
            GalleryCategory.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
            GalleryItem.find(itemFilter).sort({ displayOrder: 1 }).lean(),
            Faq.find(itemFilter).sort({ displayOrder: 1 }).lean(),
        ]);

        const pickData = (doc, isSingleton = false) => {
            if (!doc) return null;
            if (isPreview) {
                if (isSingleton) return doc.draftData || doc.publishedData;
                return doc.draftData ? { ...doc, ...doc.draftData } : doc;
            }
            return isSingleton ? doc.publishedData : doc;
        };

        const settings = settingsDoc ? pickData(settingsDoc, true) : null;
        const sections = sectionsRaw.map((sec) => ({
            sectionKey: sec.sectionKey,
            displayOrder: sec.displayOrder,
            isVisible: sec.isVisible,
            data: pickData(sec, true),
        }));

        const workspaces = workspacesRaw.map((w) => pickData(w, false));
        const configurations = configurationsRaw.map((c) => pickData(c, false));
        const amenities = amenitiesRaw.map((a) => pickData(a, false));
        const galleryItems = galleryItemsRaw.map((g) => pickData(g, false));
        const faqs = faqsRaw.map((f) => pickData(f, false));

        // Batch-resolve all referenced MediaAsset documents in a single query
        const mediaIds = collectMediaIds({ settings, sections, workspaces, galleryItems });
        const mediaDocs = mediaIds.length
            ? await MediaAsset.find({ _id: { $in: mediaIds } }).lean()
            : [];
        const mediaMap = new Map(mediaDocs.map((m) => [String(m._id), serializePublicMedia(m)]));
        const resolveMedia = (id) => (id ? mediaMap.get(String(id)) || null : null);

        const resolvedSettings = settings
            ? {
                ...settings,
                branding: {
                    ...settings.branding,
                    logo: resolveMedia(settings.branding?.logoMediaId),
                    favicon: resolveMedia(settings.branding?.faviconMediaId),
                },
                seo: {
                    ...settings.seo,
                    ogImage: resolveMedia(settings.seo?.ogImageMediaId),
                },
            }
            : null;

        const resolvedSections = sections.map((sec) => {
            if (sec.sectionKey === 'hero' && sec.data) {
                return {
                    ...sec,
                    data: {
                        ...sec.data,
                        backgroundMedia: resolveMedia(sec.data.backgroundMediaId),
                    },
                };
            }
            if (sec.sectionKey === 'about' && sec.data) {
                return {
                    ...sec,
                    data: {
                        ...sec.data,
                        imageMedia: resolveMedia(sec.data.imageMediaId),
                    },
                };
            }
            return sec;
        });

        const categoryMap = new Map(galleryCategoriesRaw.map((c) => [String(c._id), c]));

        const payload = {
            contentVersion: currentVersion,
            hasSeededContent: Boolean(settingsDoc && sectionsRaw.length > 0),
            settings: resolvedSettings,
            sections: resolvedSections,
            workspaces: workspaces.map((w) => ({
                id: String(w._id),
                slug: w.slug,
                title: w.title,
                description: w.description,
                imageMedia: resolveMedia(w.imageMediaId),
                imageAlt: w.imageAlt || w.title,
                isFeaturedWide: Boolean(w.isFeaturedWide),
                displayOrder: w.displayOrder,
            })),
            configurations: configurations.map((c) => ({
                id: String(c._id),
                seats: String(c.seats),
                label: c.label,
                dropdownLabel: c.dropdownLabel || `${c.seats} Workstations (${c.label})`,
                badge: c.badge || '',
                isDefaultSelected: Boolean(c.isDefaultSelected),
                showInEnquiryForm: c.showInEnquiryForm !== false,
                displayOrder: c.displayOrder,
            })),
            amenities: amenities.map((a) => ({
                id: String(a._id),
                title: a.title,
                iconKey: a.iconKey,
                displayOrder: a.displayOrder,
            })),
            galleryCategories: galleryCategoriesRaw.map((c) => ({
                id: String(c._id),
                name: c.name,
                slug: c.slug,
                displayOrder: c.displayOrder,
            })),
            galleryItems: galleryItems
                .filter((g) => categoryMap.has(String(g.categoryId)))
                .map((g) => {
                    const cat = categoryMap.get(String(g.categoryId));
                    return {
                        id: String(g._id),
                        title: g.title,
                        categoryId: String(g.categoryId),
                        categoryName: cat?.name || '',
                        imageMedia: resolveMedia(g.imageMediaId),
                        imageAlt: g.imageAlt || g.title,
                        displayOrder: g.displayOrder,
                    };
                }),
            faqs: faqs.map((f) => ({
                id: String(f._id),
                question: f.question,
                answer: f.answer,
                displayOrder: f.displayOrder,
            })),
        };

        if (!isPreview) {
            setCachedPublicSite(payload, currentVersion);
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('ETag', `"kwx-v${currentVersion}"`);
        }

        return res.json({ success: true, isPreview, data: payload });
    } catch (err) {
        next(err);
    }
};
