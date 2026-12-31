import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';

export default function WhoWeCaterTo() {
    const { getSection } = useSiteContent();
    const data = getSection('who_we_cater_to');
    const sectors = [...(data.sectors || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    if (sectors.length === 0) return null;

    return (
        <section id="sectors" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow={data.eyebrow}
                    title={data.title}
                    subtitle={data.subtitle}
                />

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
                    {sectors.map((sector, idx) => {
                        const label = typeof sector === 'string' ? sector : sector.label;
                        return (
                            <div
                                key={`${label}-${idx}`}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-center font-semibold text-navy hover:border-orange hover:bg-orange/5 transition"
                            >
                                {label}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
