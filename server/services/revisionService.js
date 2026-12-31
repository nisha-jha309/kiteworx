import ContentRevision from '../models/ContentRevision.js';

const MAX_REVISIONS_PER_ENTITY = 20;

export const recordRevision = async ({ entityType, entityId, entityLabel = '', action, snapshot, userId }) => {
    try {
        await ContentRevision.create({
            entityType,
            entityId: String(entityId),
            entityLabel,
            action,
            snapshot,
            createdBy: userId || undefined,
        });

        // Keep history lean: prune oldest revisions beyond limit
        const overflow = await ContentRevision.find({ entityType, entityId: String(entityId) })
            .sort({ createdAt: -1 })
            .skip(MAX_REVISIONS_PER_ENTITY)
            .select('_id')
            .lean();

        if (overflow.length > 0) {
            await ContentRevision.deleteMany({ _id: { $in: overflow.map((d) => d._id) } });
        }
    } catch (err) {
        console.warn('[revision] Failed to record revision:', err.message);
    }
};
