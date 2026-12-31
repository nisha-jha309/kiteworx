import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';
import { getPublicIcon } from '../../constants/publicIconMap';

export default function AmenitiesGrid() {
    const { content, getSection } = useSiteContent();
    const heading = getSection('amenities');
    const items = content.amenities || [];

    if (items.length === 0) return null;

    return (
        <section id="amenities" className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow={heading.eyebrow}
                    title={heading.title}
                    subtitle={heading.subtitle}
                />

                <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {items.map((item) => {
                        const IconComponent = getPublicIcon(item.iconKey || item.icon);
                        return (
                            <div
                                key={item.id || item.title}
                                className="flex flex-col items-center text-center rounded-xl bg-white p-6 border border-slate-200/80 shadow-sm hover:border-orange/50 transition"
                            >
                                <div className="p-3 rounded-xl bg-navy/5 text-orange mb-4">
                                    <IconComponent size={24} />
                                </div>
                                <p className="text-sm font-semibold text-navy">{item.title}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
