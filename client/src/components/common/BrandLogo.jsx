import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../../services/api';

const FALLBACK_LOGO = '/kiteworx.png';

export default function BrandLogo({ className = 'h-10', logoUrl, alt = 'KiteWorx Flexible Business Center' }) {
    const resolved = logoUrl ? resolveMediaUrl(logoUrl) : FALLBACK_LOGO;
    const [src, setSrc] = useState(resolved);

    useEffect(() => {
        setSrc(resolved);
    }, [resolved]);

    return (
        <img
            src={src}
            alt={alt}
            className={`${className} w-auto object-contain`}
            decoding="async"
            onError={() => {
                if (src !== FALLBACK_LOGO) {
                    setSrc(FALLBACK_LOGO);
                }
            }}
        />
    );
}
