import * as Icons from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { amenitiesData } from '../../data/amenitiesData';

export default function AmenitiesGrid() {
    return (
        <section id="amenities" className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow="Amenities & Facilities"
                    title="Everything You Need to Do Your Best Work."
                    subtitle="Focus on your business while enjoying a workspace equipped with essential facilities, thoughtful interiors and modern infrastructure."
                />

                <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                    {amenitiesData.map(({ title, icon }) => {
                        const IconComponent = Icons[icon] || Icons.CheckCircle;
                        return (
                            <div
                                key={title}
                                className="flex flex-col items-center text-center rounded-xl bg-white p-6 border border-slate-200/80 shadow-sm hover:border-orange/50 transition"
                            >
                                <div className="p-3 rounded-xl bg-navy/5 text-orange mb-4">
                                    <IconComponent size={24} />
                                </div>
                                <p className="text-sm font-semibold text-navy">{title}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}