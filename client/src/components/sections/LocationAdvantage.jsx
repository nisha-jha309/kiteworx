import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';
import { getPublicIcon } from '../../constants/publicIconMap';

export default function LocationAdvantage() {
    const { getSection } = useSiteContent();
    const loc = getSection('location');
    const highlights = loc.highlights || [];

    return (
        <section id="location" className="py-20 bg-navy text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <SectionHeading
                        light
                        eyebrow={loc.eyebrow}
                        title={loc.title}
                        subtitle={loc.subtitle}
                    />

                    <ul className="mt-8 space-y-4">
                        {highlights.map((item, idx) => {
                            const Icon = getPublicIcon(item.iconKey);
                            return (
                                <li key={`${item.text}-${idx}`} className="flex items-center gap-3 text-slate-200">
                                    <span className="p-2 rounded-lg bg-orange/20 text-orange shrink-0">
                                        <Icon size={18} />
                                    </span>
                                    <span className="text-sm sm:text-base">{item.text}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                {loc.mapEmbedUrl && (
                    <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl h-[380px]">
                        <iframe
                            title={loc.mapTitle || 'Kiteworx Location Map'}
                            src={loc.mapEmbedUrl}
                            className="w-full h-full border-0"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                )}
            </div>
        </section>
    );
}
