import { useState, useMemo } from 'react';
import { Search, X, Check } from 'lucide-react';
import { PUBLIC_ICON_MAP } from '../../constants/publicIconMap';

// Admin-only catalog metadata with human-friendly keywords & categories.
// Never bundled into the public website!
const ICON_CATALOG = [
    // Office & Workspace
    { key: 'Armchair', label: 'Furnished Chair', category: 'Office', keywords: 'seat furniture desk ergonomic office comfort' },
    { key: 'Sofa', label: 'Lounge Sofa', category: 'Office', keywords: 'waiting breakout couch seating relax lounge' },
    { key: 'Briefcase', label: 'Executive Cabin', category: 'Office', keywords: 'business manager office private suite work' },
    { key: 'LayoutGrid', label: 'Flexible Seating', category: 'Office', keywords: 'layout grid hot desk open workspace plan' },
    { key: 'KeyRound', label: 'Ready to Move', category: 'Office', keywords: 'key access move in lock door unlock' },
    { key: 'DoorOpen', label: 'Private Entry', category: 'Office', keywords: 'entrance room open door access' },
    { key: 'Layers', label: 'Multi-Floor', category: 'Office', keywords: 'floors levels stack space corporate' },
    { key: 'Building', label: 'Corporate Park', category: 'Office', keywords: 'tower building commercial plaza campus' },
    { key: 'Building2', label: 'Business Center', category: 'Office', keywords: 'office building headquarters tower skyscraper' },
    { key: 'FileText', label: 'Documentation', category: 'Office', keywords: 'lease contract paper document agreement' },
    { key: 'Package', label: 'Mail & Courier', category: 'Office', keywords: 'delivery parcel reception box package' },

    // Meetings & Tech
    { key: 'Users', label: 'Meeting Rooms', category: 'Meetings & Tech', keywords: 'team conference group collaboration people' },
    { key: 'Presentation', label: 'Boardroom', category: 'Meetings & Tech', keywords: 'projector screen pitch seminar conference' },
    { key: 'Video', label: 'Video Conferencing', category: 'Meetings & Tech', keywords: 'zoom call camera meeting remote online' },
    { key: 'Monitor', label: 'Display / AV', category: 'Meetings & Tech', keywords: 'tv screen computer display monitor' },
    { key: 'Laptop', label: 'Workstation', category: 'Meetings & Tech', keywords: 'desk computer notebook tech remote' },
    { key: 'Printer', label: 'Printing Hub', category: 'Meetings & Tech', keywords: 'scan copy print paper office supplies' },
    { key: 'Wifi', label: 'High-Speed WiFi', category: 'Meetings & Tech', keywords: 'internet broadband wireless fiber network' },
    { key: 'Phone', label: 'Phone Booth / Call', category: 'Meetings & Tech', keywords: 'call support contact hotline voice' },
    { key: 'Headphones', label: 'Quiet / Support', category: 'Meetings & Tech', keywords: 'bpo kpo audio headset focus call center' },
    { key: 'Mail', label: 'Business Mail', category: 'Meetings & Tech', keywords: 'email inbox correspondence message' },
    { key: 'Calendar', label: 'Booking & Events', category: 'Meetings & Tech', keywords: 'schedule tour appointment date' },

    // Amenities & Comfort
    { key: 'Coffee', label: 'Cafeteria & Coffee', category: 'Comfort', keywords: 'tea cafe pantry drink break refreshment' },
    { key: 'CupSoda', label: 'Beverages', category: 'Comfort', keywords: 'drinks juice water vending canteen' },
    { key: 'Utensils', label: 'Dining Area', category: 'Comfort', keywords: 'food lunch eat cafeteria restaurant' },
    { key: 'Bell', label: 'Reception Desk', category: 'Comfort', keywords: 'front desk concierge welcome lobby help' },
    { key: 'Trees', label: 'Landscaped Views', category: 'Comfort', keywords: 'green garden nature park outdoor plants' },
    { key: 'Sun', label: 'Natural Light', category: 'Comfort', keywords: 'bright window daylight airy sun' },
    { key: 'Wind', label: 'Air Conditioning', category: 'Comfort', keywords: 'hvac ventilation cooling fresh air ac' },
    { key: 'Thermometer', label: 'Climate Control', category: 'Comfort', keywords: 'temperature cooling heating comfort' },
    { key: 'Droplets', label: 'Drinking Water', category: 'Comfort', keywords: 'water purifier RO hydration dispenser' },
    { key: 'Sparkles', label: 'Housekeeping', category: 'Comfort', keywords: 'clean tidy maintenance sanitized hygiene' },
    { key: 'Accessibility', label: 'Accessible Space', category: 'Comfort', keywords: 'wheelchair ramp inclusive disability friendly' },

    // Power & Security
    { key: 'Zap', label: 'Power Backup', category: 'Utilities', keywords: 'electricity generator 24/7 ups energy power' },
    { key: 'BatteryCharging', label: 'Charging Points', category: 'Utilities', keywords: 'ev charger battery backup plug power' },
    { key: 'Plug', label: 'Power Outlets', category: 'Utilities', keywords: 'socket desk power electricity cable' },
    { key: 'ShieldCheck', label: 'Security & Guard', category: 'Utilities', keywords: 'safe secure protection verified cctv guard' },
    { key: 'Camera', label: 'CCTV Surveillance', category: 'Utilities', keywords: 'security monitoring camera safety' },
    { key: 'Lock', label: 'Access Control', category: 'Utilities', keywords: 'biometric card keycard private secure' },
    { key: 'Clock', label: '24/7 Access', category: 'Utilities', keywords: 'hours timing open round the clock time' },
    { key: 'ArrowUpDown', label: 'Elevators / Lifts', category: 'Utilities', keywords: 'lift elevator vertical stairs floors up down' },

    // Location & Transit
    { key: 'TrainFront', label: 'Metro Station', category: 'Location', keywords: 'train rail subway badarpur transit commute' },
    { key: 'MapPin', label: 'Location Pin', category: 'Location', keywords: 'address border point zero map spot place' },
    { key: 'Navigation', label: 'Highway Access', category: 'Location', keywords: 'road nh19 route direction connectivity mathura' },
    { key: 'Compass', label: 'Strategic Hub', category: 'Location', keywords: 'direction central border location landmark' },
    { key: 'Car', label: 'Car Parking', category: 'Location', keywords: 'vehicle drive valet parking garage commute' },
    { key: 'ParkingCircle', label: 'Dedicated Parking', category: 'Location', keywords: 'park spot lot car bike basement' },
    { key: 'Bus', label: 'Bus Connectivity', category: 'Location', keywords: 'public transport shuttle stop commute' },
    { key: 'Bike', label: 'Two-Wheeler Parking', category: 'Location', keywords: 'scooter cycle bicycle parking commute' },
    { key: 'Globe', label: 'Global Connectivity', category: 'Location', keywords: 'international business world remote' },

    // Trust & Quality
    { key: 'BadgeCheck', label: 'Verified Quality', category: 'Highlights', keywords: 'certified approved tick quality badge' },
    { key: 'CheckCircle', label: 'Included Feature', category: 'Highlights', keywords: 'check tick done included yes ok' },
    { key: 'Star', label: 'Premium Feature', category: 'Highlights', keywords: 'best top rated highlight favorite' },
    { key: 'Award', label: 'Grade-A Standard', category: 'Highlights', keywords: 'excellence quality premium ribbon award' },
    { key: 'HeartHandshake', label: 'Business Support', category: 'Highlights', keywords: 'partnership hospitality service community' },
];

const CATEGORIES = ['All', 'Office', 'Meetings & Tech', 'Comfort', 'Utilities', 'Location', 'Highlights'];

/**
 * Reusable visual Lucide Icon Picker (Select / Cancel / Replace).
 * Stores only stable string identifiers (e.g. 'TrainFront') — never JSX or executable code.
 */
export default function IconPicker({ value, onChange, label = 'Icon' }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [pendingKey, setPendingKey] = useState(value || 'CheckCircle');

    const currentEntry = ICON_CATALOG.find((i) => i.key === value) || {
        key: value || 'CheckCircle',
        label: value || 'Check Circle',
    };
    const CurrentIcon = PUBLIC_ICON_MAP[currentEntry.key] || PUBLIC_ICON_MAP.CheckCircle;

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return ICON_CATALOG.filter((item) => {
            if (category !== 'All' && item.category !== category) return false;
            if (!q) return true;
            return (
                item.label.toLowerCase().includes(q) ||
                item.key.toLowerCase().includes(q) ||
                item.keywords.includes(q)
            );
        });
    }, [search, category]);

    const handleOpen = () => {
        setPendingKey(value || 'CheckCircle');
        setSearch('');
        setCategory('All');
        setOpen(true);
    };

    const handleConfirm = () => {
        onChange(pendingKey);
        setOpen(false);
    };

    return (
        <div>
            {label && <span className="block text-xs font-semibold text-navy mb-1.5">{label}</span>}
            <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy/5 text-orange shrink-0">
                    <CurrentIcon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy truncate">{currentEntry.label}</p>
                    <p className="text-xs text-slate-500">Selected icon</p>
                </div>
                <button
                    type="button"
                    onClick={handleOpen}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy hover:border-orange hover:text-orange transition cursor-pointer"
                >
                    {value ? 'Replace' : 'Choose'}
                </button>
            </div>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/60 backdrop-blur-xs p-4"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[85vh]"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Visual Icon Picker"
                    >
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                            <div>
                                <h3 className="text-lg font-bold text-navy">Select an Icon</h3>
                                <p className="text-xs text-slate-500">Search by keyword like “wifi”, “coffee”, “train”, or “parking”.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                aria-label="Cancel icon selection"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="px-5 pt-4 space-y-3">
                            <div className="relative">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search icons (e.g. parking, coffee, lift, wifi)…"
                                    autoFocus
                                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setCategory(cat)}
                                        className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                                            category === cat
                                                ? 'bg-navy text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5">
                            {filtered.length === 0 ? (
                                <p className="text-center py-10 text-sm text-slate-500">
                                    No icons match “{search}”. Try another keyword.
                                </p>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                                    {filtered.map((item) => {
                                        const Icon = PUBLIC_ICON_MAP[item.key] || PUBLIC_ICON_MAP.CheckCircle;
                                        const selected = pendingKey === item.key;
                                        return (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => setPendingKey(item.key)}
                                                className={`relative flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition cursor-pointer ${
                                                    selected
                                                        ? 'border-orange bg-orange/5 text-navy shadow-sm'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:border-navy/40 hover:bg-slate-50'
                                                }`}
                                            >
                                                {selected && (
                                                    <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-orange text-white flex items-center justify-center">
                                                        <Check size={10} />
                                                    </span>
                                                )}
                                                <Icon size={22} className={selected ? 'text-orange' : 'text-navy'} />
                                                <span className="text-[11px] font-medium leading-tight">{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                {(() => {
                                    const Preview = PUBLIC_ICON_MAP[pendingKey] || PUBLIC_ICON_MAP.CheckCircle;
                                    const meta = ICON_CATALOG.find((i) => i.key === pendingKey);
                                    return (
                                        <>
                                            <Preview size={16} className="text-orange" />
                                            <span>
                                                Selected: <strong className="text-navy">{meta?.label || pendingKey}</strong>
                                            </span>
                                        </>
                                    );
                                })()}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirm}
                                    className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-hover cursor-pointer"
                                >
                                    Select Icon
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
