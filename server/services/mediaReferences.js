import SiteSettings from '../models/SiteSettings.js';
import PageSection from '../models/PageSection.js';
import Workspace from '../models/Workspace.js';
import GalleryItem from '../models/GalleryItem.js';

/**
 * Checks BOTH draft and published payloads across every collection that references MediaAsset IDs.
 */
export const findMediaReferences = async (mediaId) => {
    const idStr = String(mediaId);
    const references = [];

    // 1. SiteSettings (branding.logoMediaId, branding.faviconMediaId, seo.ogImageMediaId)
    const settings = await SiteSettings.findOne({ key: 'global' }).lean();
    if (settings) {
        const checkSettingsSlot = (data, stage) => {
            if (!data) return;
            if (String(data.branding?.logoMediaId || '') === idStr) {
                references.push({ type: 'site_settings', label: `Site Settings — Brand Logo (${stage})`, field: 'branding.logoMediaId' });
            }
            if (String(data.branding?.faviconMediaId || '') === idStr) {
                references.push({ type: 'site_settings', label: `Site Settings — Favicon (${stage})`, field: 'branding.faviconMediaId' });
            }
            if (String(data.seo?.ogImageMediaId || '') === idStr) {
                references.push({ type: 'site_settings', label: `Site Settings — OG Image (${stage})`, field: 'seo.ogImageMediaId' });
            }
        };
        checkSettingsSlot(settings.draftData, 'draft');
        checkSettingsSlot(settings.publishedData, 'published');
    }

    // 2. PageSections (hero.backgroundMediaId, about.imageMediaId)
    const sections = await PageSection.find({
        sectionKey: { $in: ['hero', 'about'] },
    }).lean();
    for (const sec of sections) {
        if (sec.sectionKey === 'hero') {
            if (String(sec.draftData?.backgroundMediaId || '') === idStr) {
                references.push({ type: 'page_section', id: 'hero', label: 'Hero Banner Background (draft)' });
            }
            if (String(sec.publishedData?.backgroundMediaId || '') === idStr) {
                references.push({ type: 'page_section', id: 'hero', label: 'Hero Banner Background (published)' });
            }
        }
        if (sec.sectionKey === 'about') {
            if (String(sec.draftData?.imageMediaId || '') === idStr) {
                references.push({ type: 'page_section', id: 'about', label: 'About Us Image (draft)' });
            }
            if (String(sec.publishedData?.imageMediaId || '') === idStr) {
                references.push({ type: 'page_section', id: 'about', label: 'About Us Image (published)' });
            }
        }
    }

    // 3. Workspaces (published field + draftData)
    const workspaces = await Workspace.find({
        $or: [
            { imageMediaId: mediaId },
            { 'draftData.imageMediaId': idStr },
            { 'draftData.imageMediaId': mediaId },
        ],
    }).select('title status').lean();
    for (const ws of workspaces) {
        references.push({
            type: 'workspace',
            id: String(ws._id),
            label: `Workspace: ${ws.title} (${ws.status})`,
        });
    }

    // 4. GalleryItems (published field + draftData)
    const galleryItems = await GalleryItem.find({
        $or: [
            { imageMediaId: mediaId },
            { 'draftData.imageMediaId': idStr },
            { 'draftData.imageMediaId': mediaId },
        ],
    }).select('title status').lean();
    for (const item of galleryItems) {
        references.push({
            type: 'gallery_item',
            id: String(item._id),
            label: `Gallery: ${item.title} (${item.status})`,
        });
    }

    return references;
};

/**
 * Detaches a MediaAsset ID (sets matching fields to null) across ALL draft and published references.
 */
export const detachMediaReferences = async (mediaId) => {
    const idStr = String(mediaId);

    // 1. SiteSettings
    const settings = await SiteSettings.findOne({ key: 'global' }).lean();
    if (settings) {
        const setOps = {};
        if (String(settings.draftData?.branding?.logoMediaId || '') === idStr) setOps['draftData.branding.logoMediaId'] = null;
        if (String(settings.draftData?.branding?.faviconMediaId || '') === idStr) setOps['draftData.branding.faviconMediaId'] = null;
        if (String(settings.draftData?.seo?.ogImageMediaId || '') === idStr) setOps['draftData.seo.ogImageMediaId'] = null;
        if (String(settings.publishedData?.branding?.logoMediaId || '') === idStr) setOps['publishedData.branding.logoMediaId'] = null;
        if (String(settings.publishedData?.branding?.faviconMediaId || '') === idStr) setOps['publishedData.branding.faviconMediaId'] = null;
        if (String(settings.publishedData?.seo?.ogImageMediaId || '') === idStr) setOps['publishedData.seo.ogImageMediaId'] = null;
        if (Object.keys(setOps).length > 0) {
            await SiteSettings.updateOne({ _id: settings._id }, { $set: setOps });
        }
    }

    // 2. PageSections (hero, about)
    const sections = await PageSection.find({ sectionKey: { $in: ['hero', 'about'] } }).lean();
    for (const sec of sections) {
        const setOps = {};
        if (sec.sectionKey === 'hero') {
            if (String(sec.draftData?.backgroundMediaId || '') === idStr) setOps['draftData.backgroundMediaId'] = null;
            if (String(sec.publishedData?.backgroundMediaId || '') === idStr) setOps['publishedData.backgroundMediaId'] = null;
        }
        if (sec.sectionKey === 'about') {
            if (String(sec.draftData?.imageMediaId || '') === idStr) setOps['draftData.imageMediaId'] = null;
            if (String(sec.publishedData?.imageMediaId || '') === idStr) setOps['publishedData.imageMediaId'] = null;
        }
        if (Object.keys(setOps).length > 0) {
            await PageSection.updateOne({ _id: sec._id }, { $set: setOps });
        }
    }

    // 3. Workspaces (published field + draftData)
    await Workspace.updateMany(
        { imageMediaId: mediaId },
        { $set: { imageMediaId: null } }
    );
    await Workspace.updateMany(
        { $or: [{ 'draftData.imageMediaId': idStr }, { 'draftData.imageMediaId': mediaId }] },
        { $set: { 'draftData.imageMediaId': null } }
    );

    // 4. GalleryItems (published field + draftData)
    await GalleryItem.updateMany(
        { imageMediaId: mediaId },
        { $set: { imageMediaId: null } }
    );
    await GalleryItem.updateMany(
        { $or: [{ 'draftData.imageMediaId': idStr }, { 'draftData.imageMediaId': mediaId }] },
        { $set: { 'draftData.imageMediaId': null } }
    );
};
