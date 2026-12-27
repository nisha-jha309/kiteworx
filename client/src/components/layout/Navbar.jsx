import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const navLinks = [
    { label: 'About Us', href: '#about' },
    { label: 'Workspaces', href: '#workspaces' },
    { label: 'Amenities', href: '#amenities' },
    { label: 'Location', href: '#location' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'FAQs', href: '#faq' },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <a href="#home" className="shrink-0">
                    <BrandLogo className="h-11" />
                </a>

                <nav className="hidden lg:flex items-center gap-7">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="text-sm font-medium text-slate-700 hover:text-orange transition-colors"
                        >
                            {link.label}
                        </a>
                    ))}
                    <a
                        href="#contact"
                        className="rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-hover transition shadow-sm"
                    >
                        Book a Tour
                    </a>
                </nav>

                <button
                    onClick={() => setOpen(!open)}
                    className="lg:hidden p-2 rounded-lg text-navy hover:bg-slate-100"
                    aria-label="Toggle menu"
                >
                    {open ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {open && (
                <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="block py-2 text-base font-medium text-slate-700 hover:text-orange"
                        >
                            {link.label}
                        </a>
                    ))}
                    <a
                        href="#contact"
                        onClick={() => setOpen(false)}
                        className="block mt-3 text-center rounded-lg bg-orange px-5 py-3 text-sm font-semibold text-white hover:bg-orange-hover"
                    >
                        Book a Tour
                    </a>
                </div>
            )}
        </header>
    );
}