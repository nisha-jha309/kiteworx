import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { env } from '../config/env.js';
import connectDB from '../config/db.js';
import MediaAsset from '../models/MediaAsset.js';
import SiteSettings from '../models/SiteSettings.js';
import PageSection from '../models/PageSection.js';
import Workspace from '../models/Workspace.js';
import OfficeConfiguration from '../models/OfficeConfiguration.js';
import Amenity from '../models/Amenity.js';
import GalleryCategory from '../models/GalleryCategory.js';
import GalleryItem from '../models/GalleryItem.js';
import Faq from '../models/Faq.js';
import { ensureUploadRoot, processAndStoreImage } from '../services/mediaStorage.js';
import {
    buildDefaultSettings,
    buildDefaultSections,
    defaultAmenities,
    defaultConfigurations,
    defaultGalleryCategories,
    defaultFaqs,
} from '../services/defaultSeedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '../../client');

const ensureExistingVariantsOnDisk = async (existing, absSourcePath) => {
    const specs = [
        { key: existing.variants?.lg?.storageKey || existing.storageKey, maxWidth: 1600, quality: 82 },
        { key: existing.variants?.md?.storageKey, maxWidth: 960, quality: 80 },
        { key: existing.variants?.thumb?.storageKey, maxWidth: 400, quality: 78 },
    ].filter((s) => Boolean(s.key));

    const missing = [];
    for (const spec of specs) {
        const destPath = path.resolve(env.uploadRoot, spec.key);
        const rootWithSep = env.uploadRoot.endsWith(path.sep) ? env.uploadRoot : env.uploadRoot + path.sep;
        if (!destPath.startsWith(rootWithSep)) continue;
        try {
            await fs.access(destPath);
        } catch {
            missing.push({ ...spec, destPath });
        }
    }
    if (missing.length === 0) return;

    const buffer = await fs.readFile(absSourcePath);
    for (const spec of missing) {
        await fs.mkdir(path.dirname(spec.destPath), { recursive: true });
        const result = await sharp(buffer, { limitInputPixels: 40_000_000 })
            .rotate()
            .resize({ width: spec.maxWidth, withoutEnlargement: true })
            .webp({ quality: spec.quality, effort: 4 })
            .toBuffer();
        await fs.writeFile(spec.destPath, result);
        console.log(`[seed] Restored missing media file: ${spec.key}`);
    }
};

const ensureSeededMedia = async (relPath, folder, altText) => {
    const absPath = path.join(clientRoot, relPath);
    const filename = path.basename(relPath);

    const existing = await MediaAsset.findOne({ originalFilename: filename, folder });
    if (existing) {
        try {
            await ensureExistingVariantsOnDisk(existing, absPath);
        } catch (err) {
            console.warn(`[seed] Could not restore missing files for ${relPath}: ${err.message}`);
        }
        return existing;
    }

    try {
        const buffer = await fs.readFile(absPath);
        const stored = await processAndStoreImage({ buffer, folder, originalFilename: filename });
        return await MediaAsset.create({
            storageKey: stored.storageKey,
            variants: stored.variants,
            originalFilename: stored.originalFilename,
            folder: stored.folder,
            mimeType: stored.mimeType,
            originalMimeType: stored.originalMimeType,
            sizeBytes: stored.sizeBytes,
            width: stored.width,
            height: stored.height,
            altText,
            version: 1,
        });
    } catch (err) {
        console.warn(`[seed] Skipping missing asset ${relPath}: ${err.message}`);
        return null;
    }
};

const run = async () => {
    await connectDB();
    await ensureUploadRoot();

    // 1. Seed existing site images into persistent UPLOAD_ROOT
    const logoMedia = await ensureSeededMedia('public/kiteworx.png', 'branding', 'KiteWorx Flexible Business Center');
    const heroMedia = await ensureSeededMedia('src/assets/images/hero-workspace.webp', 'hero', 'Kiteworx modern furnished coworking office space');
    const aboutMedia = await ensureSeededMedia('src/assets/images/about-office.jpg', 'about', 'Kiteworx interior workspace');
    const executiveMedia = await ensureSeededMedia('src/assets/images/executive-cabin.webp', 'workspaces', 'Executive cabin at Kiteworx');
    const boardroomMedia = await ensureSeededMedia('src/assets/images/boardroom.webp', 'workspaces', 'Corporate boardroom at Kiteworx');
    const cafeteriaMedia = await ensureSeededMedia('src/assets/images/cafeteria-lounge.webp', 'workspaces', 'Cafeteria and breakout lounge at Kiteworx');
    const receptionMedia = await ensureSeededMedia('src/assets/images/reception-lobby.webp', 'gallery', 'Grand reception lobby');
    const exteriorMedia = await ensureSeededMedia('src/assets/images/corporate-exterior.jpg', 'gallery', 'FBD One Corporate Park exterior');

    // 2. Site Settings (idempotent — does not overwrite admin edits if already exists)
    const hasSettings = await SiteSettings.exists({ key: 'global' });
    if (!hasSettings) {
        const data = buildDefaultSettings({
            logoMediaId: logoMedia?._id || null,
            faviconMediaId: logoMedia?._id || null,
        });
        await SiteSettings.create({
            key: 'global',
            contentVersion: 1,
            hasUnpublishedChanges: false,
            draftData: data,
            publishedData: data,
            publishedAt: new Date(),
        });
        console.log('Seeded site_settings');
    }

    // 3. Page Sections
    const sections = buildDefaultSections({
        heroMediaId: heroMedia?._id || null,
        aboutMediaId: aboutMedia?._id || null,
    });
    for (const sec of sections) {
        const exists = await PageSection.exists({ sectionKey: sec.sectionKey });
        if (!exists) {
            await PageSection.create({
                sectionKey: sec.sectionKey,
                label: sec.label,
                displayOrder: sec.displayOrder,
                isVisible: sec.isVisible,
                hasUnpublishedChanges: false,
                draftData: sec.data,
                publishedData: sec.data,
                publishedAt: new Date(),
            });
            console.log(`Seeded section: ${sec.sectionKey}`);
        }
    }

    // 4. Workspaces
    if ((await Workspace.countDocuments()) === 0) {
        await Workspace.insertMany([
            {
                slug: 'open',
                title: 'Open Workspaces',
                description: 'Contemporary workstations designed to encourage productivity, collaboration and seamless teamwork.',
                imageMediaId: heroMedia?._id || null,
                imageAlt: 'Open Workspaces',
                isFeaturedWide: true,
                displayOrder: 1,
                status: 'published',
                publishedAt: new Date(),
            },
            {
                slug: 'private',
                title: 'Private Team Offices',
                description: 'Dedicated office spaces for businesses seeking privacy, focus and flexibility.',
                imageMediaId: aboutMedia?._id || null,
                imageAlt: 'Private Team Offices',
                isFeaturedWide: false,
                displayOrder: 2,
                status: 'published',
                publishedAt: new Date(),
            },
            {
                slug: 'executive',
                title: 'Executive Cabins',
                description: 'Spacious, professionally designed cabins for business leaders, senior management and focused discussions.',
                imageMediaId: executiveMedia?._id || null,
                imageAlt: 'Executive Cabins',
                isFeaturedWide: false,
                displayOrder: 3,
                status: 'published',
                publishedAt: new Date(),
            },
            {
                slug: 'boardroom',
                title: 'Meeting & Boardrooms',
                description: 'Professional spaces for presentations, client meetings, brainstorming sessions and important business conversations.',
                imageMediaId: boardroomMedia?._id || null,
                imageAlt: 'Meeting & Boardrooms',
                isFeaturedWide: false,
                displayOrder: 4,
                status: 'published',
                publishedAt: new Date(),
            },
            {
                slug: 'cafeteria',
                title: 'Cafeteria & Breakout Spaces',
                description: 'Relax, recharge and connect with colleagues in a welcoming shared environment.',
                imageMediaId: cafeteriaMedia?._id || null,
                imageAlt: 'Cafeteria & Breakout Spaces',
                isFeaturedWide: false,
                displayOrder: 5,
                status: 'published',
                publishedAt: new Date(),
            },
        ]);
        console.log('Seeded workspaces');
    }

    // 5. Office Configurations
    if ((await OfficeConfiguration.countDocuments()) === 0) {
        await OfficeConfiguration.insertMany(
            defaultConfigurations.map((c) => ({ ...c, status: 'published', publishedAt: new Date() }))
        );
        console.log('Seeded office_configurations');
    }

    // 6. Amenities
    if ((await Amenity.countDocuments()) === 0) {
        await Amenity.insertMany(
            defaultAmenities.map((a) => ({ ...a, status: 'published', publishedAt: new Date() }))
        );
        console.log('Seeded amenities');
    }

    // 7. Gallery Categories & Items
    if ((await GalleryCategory.countDocuments()) === 0) {
        const cats = await GalleryCategory.insertMany(defaultGalleryCategories);
        const bySlug = new Map(cats.map((c) => [c.slug, c._id]));
        if ((await GalleryItem.countDocuments()) === 0) {
            await GalleryItem.insertMany([
                { title: 'Grand Reception Lobby', categoryId: bySlug.get('reception'), imageMediaId: receptionMedia?._id || null, imageAlt: 'Grand Reception Lobby', displayOrder: 1, status: 'published', publishedAt: new Date() },
                { title: 'Open Collaborative Workstations', categoryId: bySlug.get('open-workstations'), imageMediaId: heroMedia?._id || null, imageAlt: 'Open Collaborative Workstations', displayOrder: 2, status: 'published', publishedAt: new Date() },
                { title: 'Leadership Executive Cabin', categoryId: bySlug.get('executive-cabins'), imageMediaId: executiveMedia?._id || null, imageAlt: 'Leadership Executive Cabin', displayOrder: 3, status: 'published', publishedAt: new Date() },
                { title: 'Corporate Boardroom', categoryId: bySlug.get('boardroom'), imageMediaId: boardroomMedia?._id || null, imageAlt: 'Corporate Boardroom', displayOrder: 4, status: 'published', publishedAt: new Date() },
                { title: 'Cafeteria & Breakout Lounge', categoryId: bySlug.get('cafeteria'), imageMediaId: cafeteriaMedia?._id || null, imageAlt: 'Cafeteria & Breakout Lounge', displayOrder: 5, status: 'published', publishedAt: new Date() },
                { title: 'FBD One Corporate Park Exterior', categoryId: bySlug.get('exterior'), imageMediaId: exteriorMedia?._id || null, imageAlt: 'FBD One Corporate Park Exterior', displayOrder: 6, status: 'published', publishedAt: new Date() },
            ]);
        }
        console.log('Seeded gallery_categories and gallery_items');
    }

    // 8. FAQs
    if ((await Faq.countDocuments()) === 0) {
        await Faq.insertMany(
            defaultFaqs.map((f) => ({ ...f, status: 'published', publishedAt: new Date() }))
        );
        console.log('Seeded faqs');
    }

    console.log('CMS seed complete.');
    await mongoose.disconnect();
};

run().catch((err) => {
    console.error('Seed content failed:', err);
    process.exit(1);
});
