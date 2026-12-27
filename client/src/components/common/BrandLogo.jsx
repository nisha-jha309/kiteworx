export default function BrandLogo({ dark = false, className = 'h-10' }) {
    const img = (
        <img
            src="/kiteworx.webp"
            alt="KiteWorx Flexible Business Center"
            className={`${className} w-auto object-contain`}
        />
    );

    if (dark) {
        return (
            <span className="inline-flex items-center rounded-lg bg-white px-3 py-1.5">
                {img}
            </span>
        );
    }

    return img;
}
