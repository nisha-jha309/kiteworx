import { resolveMediaUrl } from '../../services/api';

export default function BrandLogo({ className = 'h-10', logoUrl, alt = 'KiteWorx Flexible Business Center' }) {
    const src = logoUrl ? resolveMediaUrl(logoUrl) : '/kiteworx.png';
    return (
        <img
            src={src}
            alt={alt}
            className={`${className} w-auto object-contain`}
            decoding="async"
        />
    );
}
