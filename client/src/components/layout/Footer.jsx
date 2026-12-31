import BrandLogo from '../common/BrandLogo';
import { useSiteContent } from '../../context/SiteContentContext';

export default function Footer() {
    const { content } = useSiteContent();
    const settings = content.settings || {};
    const branding = settings.branding || {};
    const location = settings.location || {};
    const footer = settings.footer || {};
    const quickLinks = (settings.navigation?.footerQuickLinks || []).filter((l) => l.isVisible !== false);

    return (
        <footer className="bg-navy-dark text-slate-300 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
                <div>
                    <div className="mb-4">
                        <BrandLogo
                            dark
                            className="h-11"
                            logoUrl={branding.logo?.url}
                            alt={branding.logo?.altText || branding.siteName || 'KiteWorx Flexible Business Center'}
                        />
                    </div>
                    {branding.tagline && <p className="text-orange font-semibold text-sm mb-2">{branding.tagline}</p>}
                    {branding.shortDescription && (
                        <p className="text-sm text-slate-400 leading-relaxed">{branding.shortDescription}</p>
                    )}
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                    <ul className="grid grid-cols-2 gap-2 text-sm">
                        {quickLinks.map((link) => (
                            <li key={`${link.href}-${link.label}`}>
                                <a href={link.href} className="hover:text-orange transition-colors">
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-semibold mb-4">Visit Us</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{location.addressLine}</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2">
                <p>{footer.copyrightText}</p>
                {footer.bottomNote && <p>{footer.bottomNote}</p>}
            </div>
        </footer>
    );
}
