export default function BrandLogo({ dark = false, className = 'h-10' }) {
    const navyFill = dark ? '#FFFFFF' : '#162B54';
    return (
        <svg viewBox="0 0 260 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="KiteWorx Flexible Business Center">
            <text x="0" y="38" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="42" letterSpacing="-1.5">
                <tspan fill={navyFill}>Kite</tspan>
                <tspan fill="#EB6523">Worx</tspan>
            </text>
            <path d="M18 8L30 8L20 18H12L18 8Z" fill="#EB6523" />
            <text x="86" y="56" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="13.5" fill={navyFill} letterSpacing="0.3">
                Flexible Business Center
            </text>
        </svg>
    );
}