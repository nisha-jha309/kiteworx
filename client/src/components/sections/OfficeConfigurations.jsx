import { CheckCircle2 } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';

export default function OfficeConfigurations({ selectedSeats, onSelectConfig }) {
    const { content, getSection } = useSiteContent();
    const heading = getSection('configurations');
    const items = content.configurations || [];

    if (items.length === 0) return null;

    return (
        <section id="configurations" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow={heading.eyebrow}
                    title={heading.title}
                    subtitle={heading.subtitle}
                />

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {items.map((cfg) => {
                        const isSelected = String(selectedSeats) === String(cfg.seats);
                        return (
                            <div
                                key={cfg.id || cfg.seats}
                                onClick={() => onSelectConfig(cfg.seats)}
                                className={`cursor-pointer rounded-2xl p-6 border-2 transition flex flex-col justify-between ${
                                    isSelected
                                        ? 'border-orange bg-orange/5 shadow-lg'
                                        : 'border-slate-200 bg-white hover:border-navy/40'
                                }`}
                            >
                                <div>
                                    {cfg.badge && (
                                        <span className="inline-block rounded-full bg-navy/10 text-navy px-3 py-1 text-xs font-semibold">
                                            {cfg.badge}
                                        </span>
                                    )}
                                    <p className="mt-5 text-4xl font-extrabold text-navy">
                                        {cfg.seats} <span className="text-base font-medium text-slate-500">Seats</span>
                                    </p>
                                    <p className="mt-2 text-sm text-slate-600">{cfg.label}</p>
                                </div>

                                <button
                                    type="button"
                                    className={`mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                                        isSelected
                                            ? 'bg-orange text-white'
                                            : 'bg-slate-100 text-navy hover:bg-navy hover:text-white'
                                    }`}
                                >
                                    {isSelected && <CheckCircle2 size={16} />}
                                    Select Configuration
                                </button>
                            </div>
                        );
                    })}
                </div>

                {heading.disclaimer && (
                    <p className="mt-8 text-center text-xs text-slate-500">{heading.disclaimer}</p>
                )}
            </div>
        </section>
    );
}
