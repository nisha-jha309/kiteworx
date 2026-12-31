import { resolveMediaUrl } from '../services/api';

/**
 * Generates responsive <img> props (src, srcSet, sizes, width, height, loading, decoding, fetchPriority)
 * from a CMS MediaAsset object, or gracefully returns a plain src when using a static fallback image.
 */
export const getResponsiveImageProps = (
    media,
    fallbackSrc,
    { sizes = '100vw', alt = '', eager = false, highPriority = false } = {}
) => {
    if (!media || !media.url) {
        return {
            src: fallbackSrc || '',
            alt,
            loading: eager ? 'eager' : 'lazy',
            decoding: eager ? 'sync' : 'async',
            ...(highPriority ? { fetchPriority: 'high' } : {}),
        };
    }

    const candidates = [];
    if (media.variants?.thumb?.url && media.variants.thumb.width) {
        candidates.push(`${resolveMediaUrl(media.variants.thumb.url)} ${media.variants.thumb.width}w`);
    }
    if (media.variants?.md?.url && media.variants.md.width) {
        candidates.push(`${resolveMediaUrl(media.variants.md.url)} ${media.variants.md.width}w`);
    }
    if (media.variants?.lg?.url && media.variants.lg.width) {
        candidates.push(`${resolveMediaUrl(media.variants.lg.url)} ${media.variants.lg.width}w`);
    }

    // Deduplicate identical widths (e.g. small source images where all variants share original width)
    const uniqueByWidth = new Map();
    for (const c of candidates) {
        const w = c.split(' ').pop();
        uniqueByWidth.set(w, c);
    }
    const srcSet = uniqueByWidth.size > 1 ? Array.from(uniqueByWidth.values()).join(', ') : undefined;

    return {
        src: resolveMediaUrl(media.url),
        ...(srcSet ? { srcSet, sizes } : {}),
        ...(media.width && media.height ? { width: media.width, height: media.height } : {}),
        alt: alt || media.altText || '',
        loading: eager ? 'eager' : 'lazy',
        decoding: eager ? 'sync' : 'async',
        ...(highPriority ? { fetchPriority: 'high' } : {}),
    };
};

export const formatBytes = (bytes = 0) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
        val /= 1024;
        i += 1;
    }
    return `${val >= 10 || i === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[i]}`;
};
