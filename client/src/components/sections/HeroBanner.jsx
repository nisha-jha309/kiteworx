import { ArrowRight, MapPin } from 'lucide-react';
import heroWorkspaceImg from '../../assets/images/hero-workspace.jpg';

export default function HeroBanner() {
    return (
        <section
            id="home"
            className="relative min-h-[78vh] lg:min-h-[86vh] flex flex-col justify-end overflow-hidden bg-navy-dark text-white"
        >
            {/* Full-bleed hero photography */}
            <img
                src={heroWorkspaceImg}
                alt="Kiteworx modern furnished coworking office space"
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
            />

            {/* Architectural gradient scrim for effortless legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-navy-dark/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/70 via-navy-dark/20 to-transparent" />

            {/* Minimal, high-clarity content */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10 sm:pb-14">
                <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium tracking-wide text-white/90 mb-4">
                        <MapPin size={15} className="text-orange shrink-0" />
                        <span>Point Zero, Delhi–Faridabad Border · 5 Min from Badarpur Metro</span>
                    </p>

                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.04] text-white">
                        Ready-to-Move Offices.
                    </h1>

                    <p className="mt-4 text-base sm:text-xl text-white/85 font-normal max-w-lg">
                        Furnished coworking & private offices for teams of 19 to 105.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        <a
                            href="#contact"
                            className="inline-flex items-center gap-2 rounded-lg bg-orange px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-orange-hover transition shadow-lg"
                        >
                            Book a Tour <ArrowRight size={18} />
                        </a>
                        <a
                            href="#workspaces"
                            className="inline-flex items-center rounded-lg border border-white/35 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/20 transition"
                        >
                            Explore Spaces
                        </a>
                    </div>
                </div>

                {/* Quiet single-row facts bar */}
                <div className="mt-12 sm:mt-16 pt-5 border-t border-white/20 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs sm:text-sm text-white/80">
                    <div>
                        <span className="font-bold text-white">6,200 sq. ft.</span> Corporate Floor
                    </div>
                    <div>
                        <span className="font-bold text-white">105</span> Workstations
                    </div>
                    <div>
                        <span className="font-bold text-white">Zero</span> Setup Hassle
                    </div>
                </div>
            </div>
        </section>
    );
}
