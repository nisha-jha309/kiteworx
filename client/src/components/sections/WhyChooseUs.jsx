import SectionHeading from '../common/SectionHeading';

const reasons = [
    { title: 'Ready from Day One', desc: 'Move into a recently furnished professional workspace without the complexities of setting up a conventional office.' },
    { title: 'Flexibility to Scale', desc: 'Choose a workspace configuration that suits your current team size and evolving business requirements.' },
    { title: 'A Strategic Business Address', desc: 'Benefit from a well-connected commercial location at the intersection of Delhi and Faridabad.' },
    { title: 'Professional Business Environment', desc: 'Create the right impression with thoughtfully designed interiors, executive cabins, reception and meeting facilities.' },
    { title: 'Simplified Office Setup', desc: 'Avoid the time and effort involved in furnishing and setting up an office from scratch.' },
    { title: 'Designed Around Productivity', desc: 'Enjoy a balanced environment that supports focused work, collaboration and meaningful business interactions.' },
];

export default function WhyChooseUs() {
    return (
        <section className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    eyebrow="Why Choose Kiteworx?"
                    title="More Than an Office. An Advantage for Your Business."
                />

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reasons.map((item, idx) => (
                        <div key={item.title} className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
                            <span className="text-xs font-bold text-orange">0{idx + 1}</span>
                            <h3 className="mt-2 text-lg font-bold text-navy">{item.title}</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}