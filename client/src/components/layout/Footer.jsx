import BrandLogo from '../common/BrandLogo';

const quickLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Workspaces', href: '#workspaces' },
    { label: 'Amenities', href: '#amenities' },
    { label: 'Location', href: '#location' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Contact Us', href: '#contact' },
];

export default function Footer() {
    return (
        <footer className="bg-navy-dark text-slate-300 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
                <div>
                    <div className="mb-4">
                        <BrandLogo dark className="h-11" />
                    </div>
                    <p className="text-orange font-semibold text-sm mb-2">Give Your Business Room to Fly.</p>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        Flexible, fully furnished and professionally designed workspaces for ambitious businesses.
                    </p>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                    <ul className="grid grid-cols-2 gap-2 text-sm">
                        {quickLinks.map((link) => (
                            <li key={link.href}>
                                <a href={link.href} className="hover:text-orange transition-colors">
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">Visit Us</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        Unit No. 1001, 10th Floor, FBD One Corporate Park, Sector 37, Mathura Road, NH-19,
                        Point Zero, Delhi–Faridabad Border, Faridabad, Haryana – 121003.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2">
                <p>© 2026 Kiteworx. All Rights Reserved.</p>
                <p>Delhi–Faridabad Border • 5 Mins from Badarpur Metro</p>
            </div>
        </footer>
    );
}