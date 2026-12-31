import { ArrowRight, MapPin } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { getResponsiveImageProps } from '../../utils/mediaUrl';
import { FALLBACK_MEDIA } from '../../data/defaultSiteContent';

export default function HeroBanner() {
    const { getSection } = useSiteContent();
    const hero = getSection('hero');

    const imgProps = getResponsiveImageProps(hero.backgroundMedia, FALLBACK_MEDIA.hero, {
        sizes: '100vw',
        alt: hero.backgroundAlt || 'Kiteworx modern furnished coworking office space',
        eager: true,
        highPriority: true,
    });

    return (
        <section
            id="home"
            className="relative min-h-[78vh] lg:min-h-[86vh] flex flex-col justify-end overflow-hidden bg-navy-dark text-white"
        >
            {/* Full-bleed hero photography (LCP prioritized) */}
            <img
                {...imgProps}
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
            />

            {/* Architectural gradient scrim for effortless legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/40 to-navy-dark/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/70 via-navy-dark/20 to-transparent" />

            {/* Minimal, high-clarity content */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10 sm:pb-14">
                <div className="max-w-3xl">
                    {hero.eyebrow && (
                        <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium tracking-wide text-white/90 mb-4">
                            <MapPin size={15} className="text-orange shrink-0" />
                            <span>{hero.eyebrow}</span>
                        </p>
                    )}

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-white">
                        {hero.headline}
                    </h1>

                    {hero.subtitle && (
                        <p className="mt-5 text-base sm:text-lg lg:text-xl text-white/85 font-normal leading-relaxed max-w-2xl">
                            {hero.subtitle}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        {hero.primaryCta?.label && (
                            <a
                                href={hero.primaryCta.href || '#contact'}
                                className="inline-flex items-center gap-2 rounded-lg bg-orange px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-orange-hover transition shadow-lg"
                            >
                                {hero.primaryCta.label} <ArrowRight size={18} />
                            </a>
                        )}
                        {hero.secondaryCta?.label && (
                            <a
                                href={hero.secondaryCta.href || '#workspaces'}
                                className="inline-flex items-center rounded-lg border border-white/35 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/20 transition"
                            >
                                {hero.secondaryCta.label}
                            </a>
                        )}
                    </div>
                </div>

                {/* Quiet single-row facts bar */}
                {hero.highlights?.length > 0 && (
                    <div className="mt-12 sm:mt-16 pt-5 border-t border-white/20 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs sm:text-sm text-white/80">
                        {hero.highlights.map((item, idx) => (
                            <div key={`${item.value}-${idx}`}>
                                <span className="font-bold text-white">{item.value}</span> {item.label}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
