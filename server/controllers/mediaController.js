import MediaAsset from '../models/MediaAsset.js';
import SiteSettings from '../models/SiteSettings.js';
import { mediaMetaSchema } from '../validators/contentValidators.js';
import {
    processAndStoreImage,
    deleteStoredFiles,
    serializeMediaAsset,
} from '../services/mediaStorage.js';
import { findMediaReferences, detachMediaReferences } from '../services/mediaReferences.js';
import { invalidatePublicSiteCache } from '../services/contentCache.js';
import { AppError } from '../middleware/errorHandler.js';
import { UPLOAD_FOLDERS } from '../utils/constants.js';

const bumpContentVersion = async (adminId) => {
    await SiteSettings.findOneAndUpdate(
        { key: 'global' },
        { $inc: { contentVersion: 1 }, $set: { updatedBy: adminId } },
        { upsert: false }
    );
    invalidatePublicSiteCache();
};

export const listMedia = async (req, res, next) => {
    try {
        const folder = typeof req.query.folder === 'string' && UPLOAD_FOLDERS.includes(req.query.folder)
            ? req.query.folder
            : undefined;
        const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(60, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
        const sort = req.query.sort === 'oldest'
            ? { createdAt: 1 }
            : req.query.sort === 'size_desc'
                ? { sizeBytes: -1 }
                : { createdAt: -1 };

        const query = {};
        if (folder) query.folder = folder;
        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { originalFilename: { $regex: escaped, $options: 'i' } },
                { altText: { $regex: escaped, $options: 'i' } },
                { caption: { $regex: escaped, $options: 'i' } },
            ];
        }

        const [items, total, storageAgg] = await Promise.all([
            MediaAsset.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
            MediaAsset.countDocuments(query),
            MediaAsset.aggregate([
                {
                    $group: {
                        _id: null,
                        totalFiles: { $sum: 1 },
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
        ]);

        res.json({
            success: true,
            data: items.map(serializeMediaAsset),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
            storage: {
                totalFiles: storageAgg[0]?.totalFiles || 0,
                totalBytes: storageAgg[0]?.totalBytes || 0,
            },
        });
    } catch (err) {
        next(err);
    }
};

export const uploadMedia = async (req, res, next) => {
    let writtenFiles = [];
    try {
        if (!req.file) {
            throw new AppError('Please select an image file to upload.', 400, 'FILE_REQUIRED');
        }

        const folder = UPLOAD_FOLDERS.includes(req.body?.folder) ? req.body.folder : 'general';
        const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim().slice(0, 200) : '';
        const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 300) : '';

        const stored = await processAndStoreImage({
            buffer: req.file.buffer,
            folder,
            originalFilename: req.file.originalname,
        });
        writtenFiles = stored.writtenFiles;

        const doc = await MediaAsset.create({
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
            caption,
            version: 1,
            uploadedBy: req.admin._id,
        });

        res.status(201).json({
            success: true,
            data: serializeMediaAsset(doc),
            message: 'Image uploaded and optimized to WebP.',
        });
    } catch (err) {
        if (writtenFiles.length > 0 && err.name !== 'AppError') {
            const fs = await import('fs/promises');
            await Promise.all(writtenFiles.map((f) => fs.unlink(f).catch(() => {})));
        }
        next(err);
    }
};

export const updateMediaMetadata = async (req, res, next) => {
    try {
        const parsed = mediaMetaSchema.parse(req.body);
        const asset = await MediaAsset.findByIdAndUpdate(req.params.id, parsed, {
            new: true,
            runValidators: true,
        });
        if (!asset) throw new AppError('Image not found.', 404, 'NOT_FOUND');

        await bumpContentVersion(req.admin._id);
        res.json({
            success: true,
            data: serializeMediaAsset(asset),
            message: 'Image details updated.',
        });
    } catch (err) {
        next(err);
    }
};

export const replaceMediaFile = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new AppError('Please select a replacement image.', 400, 'FILE_REQUIRED');
        }

        const existing = await MediaAsset.findById(req.params.id);
        if (!existing) throw new AppError('Image not found.', 404, 'NOT_FOUND');

        const oldSnapshot = existing.toObject();
        const stored = await processAndStoreImage({
            buffer: req.file.buffer,
            folder: existing.folder,
            originalFilename: req.file.originalname,
        });

        existing.storageKey = stored.storageKey;
        existing.variants = stored.variants;
        existing.originalFilename = stored.originalFilename;
        existing.mimeType = stored.mimeType;
        existing.originalMimeType = stored.originalMimeType;
        existing.sizeBytes = stored.sizeBytes;
        existing.width = stored.width;
        existing.height = stored.height;
        existing.version = (existing.version || 1) + 1;
        existing.uploadedBy = req.admin._id;
        await existing.save();

        // Remove previous files only AFTER database update succeeds
        await deleteStoredFiles(oldSnapshot);
        await bumpContentVersion(req.admin._id);

        res.json({
            success: true,
            data: serializeMediaAsset(existing),
            message: 'Image replaced successfully across all references.',
        });
    } catch (err) {
        next(err);
    }
};

export const getMediaReferences = async (req, res, next) => {
    try {
        const asset = await MediaAsset.findById(req.params.id).select('_id').lean();
        if (!asset) throw new AppError('Image not found.', 404, 'NOT_FOUND');

        const references = await findMediaReferences(req.params.id);
        res.json({
            success: true,
            data: { count: references.length, references },
        });
    } catch (err) {
        next(err);
    }
};

export const deleteMedia = async (req, res, next) => {
    try {
        const asset = await MediaAsset.findById(req.params.id);
        if (!asset) throw new AppError('Image not found.', 404, 'NOT_FOUND');

        const force = String(req.query.force || '').toLowerCase() === 'true';
        const references = await findMediaReferences(asset._id);
        if (references.length > 0 && !force) {
            return res.status(409).json({
                success: false,
                code: 'MEDIA_IN_USE',
                message: 'This image is currently used on the website. Confirm force delete to remove it and detach it from those sections.',
                details: references,
            });
        }

        if (references.length > 0 && force) {
            await detachMediaReferences(asset._id);
        }

        const snapshot = asset.toObject();
        await asset.deleteOne();
        await deleteStoredFiles(snapshot);
        await bumpContentVersion(req.admin._id);

        return res.json({
            success: true,
            detachedCount: references.length,
            message: references.length > 0
                ? `Image deleted and detached from ${references.length} reference(s).`
                : 'Image deleted permanently.',
        });
    } catch (err) {
        next(err);
    }
};
