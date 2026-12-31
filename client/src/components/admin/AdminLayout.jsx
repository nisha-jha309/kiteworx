import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Inbox,
    Layers,
    ImagePlus,
    Settings,
    History,
    LogOut,
    ExternalLink,
    Menu,
    X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
    {
        label: 'Overview',
        items: [
            { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
            { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
        ],
    },
    {
        label: 'Website Content',
        items: [
            { to: '/admin/sections', label: 'Page Sections', icon: Layers },
        ],
    },
    {
        label: 'System',
        items: [
            { to: '/admin/media', label: 'Media Library', icon: ImagePlus },
            { to: '/admin/settings', label: 'Site Settings', icon: Settings },
            { to: '/admin/revisions', label: 'Revisions', icon: History },
        ],
    },
];

export default function AdminLayout() {
    const { admin, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/admin/login', { replace: true });
    };

    const sidebarContent = (
        <div className="flex h-full flex-col bg-navy-dark text-slate-200">
            <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
                <BrandLogo dark className="h-8" />
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden p-1.5 text-slate-400 hover:text-white"
                    aria-label="Close sidebar"
                >
                    <X size={20} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                {navGroups.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {group.label}
                        </p>
                        <ul className="space-y-0.5">
                            {group.items.map(({ to, end, label, icon: Icon }) => (
                                <li key={to}>
                                    <NavLink
                                        to={to}
                                        end={end}
                                        onClick={() => setMobileOpen(false)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                                isActive
                                                    ? 'bg-orange text-white shadow-sm'
                                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                            }`
                                        }
                                    >
                                        <Icon size={17} />
                                        <span>{label}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-4 space-y-3">
                <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
                >
                    <ExternalLink size={14} /> View Live Website
                </a>
                <div className="flex items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{admin?.name || 'Admin'}</p>
                        <p className="text-[11px] text-slate-400 truncate">{admin?.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Sign out"
                        className="p-2 rounded-lg text-slate-400 hover:bg-white/10 hover:text-orange transition cursor-pointer"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop sidebar */}
            <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
                {sidebarContent}
            </aside>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
                    <aside className="relative w-64 max-w-[80vw] h-full shadow-2xl">{sidebarContent}</aside>
                </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col">
                <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-white border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="p-2 -ml-2 rounded-lg text-navy hover:bg-slate-100"
                        aria-label="Open menu"
                    >
                        <Menu size={22} />
                    </button>
                    <span className="text-sm font-bold text-navy">Kiteworx CMS</span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="p-2 rounded-lg text-slate-500 hover:text-orange"
                        aria-label="Sign out"
                    >
                        <LogOut size={18} />
                    </button>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
