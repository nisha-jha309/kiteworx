import { useEffect, useState } from 'react';
import { getResponsiveImageProps } from '../../utils/mediaUrl';
import { resolveMediaUrl } from '../../services/api';

/**
 * Renders a responsive CMS image with automatic fallback:
 *  - stage 0: full responsive srcSet + src from CMS MediaAsset
 *  - stage 1: drop srcSet and retry with primary media.url (handles a missing thumb/md variant on disk)
 *  - stage 2: fall back to bundled static fallbackSrc (if provided)
 */
export default function ResponsiveImage({
    media,
    fallbackSrc = '',
    sizes = '100vw',
    alt = '',
    eager = false,
    highPriority = false,
    className = '',
    onLoad,
    onError,
}) {
    const mediaKey = media?.url || '';
    const [stage, setStage] = useState(0);

    useEffect(() => {
        setStage(0);
    }, [mediaKey, fallbackSrc]);

    const baseProps = getResponsiveImageProps(media, fallbackSrc, {
        sizes,
        alt,
        eager,
        highPriority,
    });

    const handleError = (e) => {
        if (stage === 0 && baseProps.srcSet && media?.url) {
            setStage(1);
            return;
        }
        if (stage < 2 && fallbackSrc && e.currentTarget.getAttribute('src') !== fallbackSrc) {
            setStage(2);
            return;
        }
        if (onError) onError(e);
    };

    let imgProps;
    if (stage === 2 && fallbackSrc) {
        imgProps = {
            src: fallbackSrc,
            alt: alt || media?.altText || '',
            loading: eager ? 'eager' : 'lazy',
            decoding: eager ? 'sync' : 'async',
            ...(highPriority ? { fetchPriority: 'high' } : {}),
        };
    } else if (stage === 1 && media?.url) {
        imgProps = {
            src: resolveMediaUrl(media.url),
            alt: alt || media.altText || '',
            ...(media.width && media.height ? { width: media.width, height: media.height } : {}),
            loading: eager ? 'eager' : 'lazy',
            decoding: eager ? 'sync' : 'async',
            ...(highPriority ? { fetchPriority: 'high' } : {}),
        };
    } else {
        imgProps = baseProps;
    }

    if (!imgProps.src) return null;

    return <img {...imgProps} className={className} onLoad={onLoad} onError={handleError} />;
}
