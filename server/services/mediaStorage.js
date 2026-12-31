import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { UPLOAD_FOLDERS } from '../utils/constants.js';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const storage = multer.memoryStorage();

export const uploadSingleImage = multer({
    storage,
    limits: {
        fileSize: env.maxUploadBytes,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIMES.has(file.mimetype)) {
            return cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400, 'INVALID_FILE_TYPE'));
        }
        return cb(null, true);
    },
}).single('image');

const ensureSafePath = (relativeKey) => {
    const normalized = path.normalize(relativeKey).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.resolve(env.uploadRoot, normalized);
    const rootWithSep = env.uploadRoot.endsWith(path.sep) ? env.uploadRoot : env.uploadRoot + path.sep;
    if (!fullPath.startsWith(rootWithSep)) {
        throw new AppError('Invalid storage path.', 400, 'INVALID_STORAGE_PATH');
    }
    return fullPath;
};

export const sanitizeDisplayFilename = (name = 'image') => {
    const base = path.basename(name).replace(/[^\w.\- ()]/g, '_').trim();
    return (base || 'image').slice(0, 180);
};

export const buildMediaUrl = (storageKey, version = 1) => {
    if (!storageKey) return '';
    const cleanKey = String(storageKey).replace(/\\/g, '/').replace(/^\/+/, '');
    return `${env.publicMediaBaseUrl}/${cleanKey}?v=${version}`;
};

export const serializeMediaAsset = (doc) => {
    if (!doc) return null;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    const v = obj.version || 1;
    const thumbKey = obj.variants?.thumb?.storageKey || obj.storageKey;
    const mdKey = obj.variants?.md?.storageKey || obj.storageKey;
    const lgKey = obj.variants?.lg?.storageKey || obj.storageKey;
    return {
        _id: String(obj._id),
        id: String(obj._id),
        originalFilename: obj.originalFilename,
        folder: obj.folder,
        mimeType: obj.mimeType,
        sizeBytes: obj.sizeBytes,
        width: obj.width,
        height: obj.height,
        altText: obj.altText || '',
        caption: obj.caption || '',
        version: v,
        url: buildMediaUrl(lgKey, v),
        variants: {
            thumb: {
                url: buildMediaUrl(thumbKey, v),
                width: obj.variants?.thumb?.width || obj.width,
                height: obj.variants?.thumb?.height || obj.height,
                sizeBytes: obj.variants?.thumb?.sizeBytes || obj.sizeBytes,
            },
            md: {
                url: buildMediaUrl(mdKey, v),
                width: obj.variants?.md?.width || obj.width,
                height: obj.variants?.md?.height || obj.height,
                sizeBytes: obj.variants?.md?.sizeBytes || obj.sizeBytes,
            },
            lg: {
                url: buildMediaUrl(lgKey, v),
                width: obj.variants?.lg?.width || obj.width,
                height: obj.variants?.lg?.height || obj.height,
                sizeBytes: obj.variants?.lg?.sizeBytes || obj.sizeBytes,
            },
        },
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
    };
};

// Lightweight serialized representation for public website payload
export const serializePublicMedia = (doc) => {
    const full = serializeMediaAsset(doc);
    if (!full) return null;
    return {
        id: full.id,
        url: full.url,
        width: full.width,
        height: full.height,
        altText: full.altText,
        variants: full.variants,
    };
};

export const ensureUploadRoot = async () => {
    await fs.mkdir(env.uploadRoot, { recursive: true });
};

/**
 * Validates raw bytes (magic bytes + Sharp decode), strips EXIF metadata,
 * produces 3 responsive WebP variants, and writes them atomically to UPLOAD_ROOT.
 */
export const processAndStoreImage = async ({ buffer, folder = 'general', originalFilename = 'image.webp' }) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new AppError('No image file data received.', 400, 'EMPTY_FILE');
    }

    const detected = await fileTypeFromBuffer(buffer);
    if (!detected || !ALLOWED_MIMES.has(detected.mime)) {
        throw new AppError(
            'Unsupported or unsafe file content. Only real JPEG, PNG, and WebP images are permitted.',
            400,
            'INVALID_FILE_CONTENT'
        );
    }

    // Verify Sharp can safely decode the image & inspect dimensions
    let meta;
    try {
        meta = await sharp(buffer, { limitInputPixels: 40_000_000 }).metadata();
    } catch {
        throw new AppError('Corrupted or invalid image file.', 400, 'CORRUPT_IMAGE');
    }

    if (!meta.width || !meta.height) {
        throw new AppError('Could not read image dimensions.', 400, 'INVALID_IMAGE_DIMENSIONS');
    }

    const safeFolder = UPLOAD_FOLDERS.includes(folder) ? folder : 'general';
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const id = crypto.randomUUID();
    const relDir = path.posix.join(safeFolder, year, month);
    const absDir = ensureSafePath(relDir);

    await fs.mkdir(absDir, { recursive: true });

    const writtenFiles = [];
    const buildVariant = async (suffix, maxWidth, quality) => {
        const filename = suffix ? `${id}-${suffix}.webp` : `${id}.webp`;
        const relKey = path.posix.join(relDir, filename);
        const absPath = ensureSafePath(relKey);

        const result = await sharp(buffer, { limitInputPixels: 40_000_000 })
            .rotate() // Apply EXIF orientation automatically before stripping metadata
            .resize({ width: maxWidth, withoutEnlargement: true })
            .webp({ quality, effort: 4 })
            .toBuffer({ resolveWithObject: true });

        await fs.writeFile(absPath, result.data, { flag: 'wx' });
        writtenFiles.push(absPath);

        return {
            storageKey: relKey,
            width: result.info.width,
            height: result.info.height,
            sizeBytes: result.info.size,
        };
    };

    try {
        const lg = await buildVariant('', 1600, 82);
        const md = await buildVariant('md', 960, 80);
        const thumb = await buildVariant('thumb', 400, 78);

        return {
            storageKey: lg.storageKey,
            variants: { thumb, md, lg },
            originalFilename: sanitizeDisplayFilename(originalFilename),
            folder: safeFolder,
            mimeType: 'image/webp',
            originalMimeType: detected.mime,
            sizeBytes: lg.sizeBytes,
            width: lg.width,
            height: lg.height,
            writtenFiles,
        };
    } catch (err) {
        await Promise.all(writtenFiles.map((f) => fs.unlink(f).catch(() => {})));
        throw err;
    }
};

export const deleteStoredFiles = async (asset) => {
    if (!asset) return;
    const keys = new Set([
        asset.storageKey,
        asset.variants?.thumb?.storageKey,
        asset.variants?.md?.storageKey,
        asset.variants?.lg?.storageKey,
    ].filter(Boolean));

    await Promise.all(
        Array.from(keys).map(async (key) => {
            try {
                const absPath = ensureSafePath(key);
                await fs.unlink(absPath);
            } catch (err) {
                if (err.code !== 'ENOENT') {
                    console.warn(`[media] Failed to unlink ${key}:`, err.message);
                }
            }
        })
    );
};
