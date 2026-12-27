import { MapPin, TrainFront, Navigation, Building } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';

const highlights = [
    { icon: TrainFront, text: '5-minute walk from Badarpur Metro Station' },
    { icon: Navigation, text: 'Direct accessibility via Mathura Road (NH-19)' },
    { icon: MapPin, text: 'Strategically located at Point Zero, Delhi–Faridabad border' },
    { icon: Building, text: 'Located within FBD One Corporate Park, Sector 37' },
];

export default function LocationAdvantage() {
    return (
        <section id="location" className="py-20 bg-navy text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <SectionHeading
                        light
                        eyebrow="Location Advantage"
                        title="Connected to Everything That Matters."
                        subtitle="Located at Point Zero, on Mathura Road (NH-19), Kiteworx offers excellent accessibility between Delhi and Faridabad, making everyday commuting convenient for your employees, clients and business associates."
                    />

                    <ul className="mt-8 space-y-4">
                        {highlights.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-3 text-slate-200">
                                <span className="p-2 rounded-lg bg-orange/20 text-orange shrink-0">
                                    <Icon size={18} />
                                </span>
                                <span className="text-sm sm:text-base">{text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl h-[380px]">
                    <iframe
                        title="Kiteworx Location Map"
                        src="https://www.google.com/maps?q=FBD+One+Corporate+Park+Sector+37+Faridabad&output=embed"
                        className="w-full h-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </div>
        </section>
    );
}