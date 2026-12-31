import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';

export default function WhyChooseUs() {
    const { getSection } = useSiteContent();
    const data = getSection('why_choose_us');
    const reasons = [...(data.reasons || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    if (reasons.length === 0) return null;

    return (
        <section id="why-choose-us" className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading eyebrow={data.eyebrow} title={data.title} />

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reasons.map((item, idx) => (
                        <div key={`${item.title}-${idx}`} className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
                            <span className="text-xs font-bold text-orange">{String(idx + 1).padStart(2, '0')}</span>
                            <h3 className="mt-2 text-lg font-bold text-navy">{item.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description || item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
