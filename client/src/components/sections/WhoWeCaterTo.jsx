import SectionHeading from '../common/SectionHeading';

const sectors = [
    'Startups & Entrepreneurs',
    'IT & Technology Companies',
    'BPO & KPO Companies',
    'Media & Creative Agencies',
    'Banks & Financial Institutions',
    'Training Institutes',
    'Corporate Enterprises',
    'Consulting Firms',
    'Expanding Business Teams',
];

export default function WhoWeCaterTo() {
    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow="Who We Cater To"
                    title="Built for Businesses of Every Kind."
                    subtitle="Whatever your industry or stage of growth, Kiteworx offers the flexibility to create a workspace that works for your business."
                />

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
                    {sectors.map((sector) => (
                        <div
                            key={sector}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-center font-semibold text-navy hover:border-orange hover:bg-orange/5 transition"
                        >
                            {sector}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}