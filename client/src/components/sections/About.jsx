import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';
import { getResponsiveImageProps } from '../../utils/mediaUrl';
import { FALLBACK_MEDIA } from '../../data/defaultSiteContent';

export default function AboutUs() {
    const { getSection } = useSiteContent();
    const about = getSection('about');

    const imgProps = getResponsiveImageProps(about.imageMedia, FALLBACK_MEDIA.about, {
        sizes: '(max-width: 1024px) 100vw, 50vw',
        alt: about.imageAlt || 'Kiteworx interior workspace',
        eager: false,
    });

    return (
        <section id="about" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <SectionHeading eyebrow={about.eyebrow} title={about.title} />
                    <div className="mt-6 space-y-4 text-slate-600 leading-relaxed">
                        {(about.paragraphs || []).map((p, idx) => (
                            <p key={idx}>{p}</p>
                        ))}
                    </div>
                    {about.pullQuote && (
                        <p className="mt-6 text-lg font-bold text-navy border-l-4 border-orange pl-4">
                            {about.pullQuote}
                        </p>
                    )}
                </div>

                <div className="relative">
                    <img
                        {...imgProps}
                        className="rounded-2xl shadow-xl object-cover w-full h-[420px]"
                    />
                    {(about.badgeTitle || about.badgeSubtitle) && (
                        <div className="absolute -bottom-6 -left-6 hidden sm:block rounded-xl bg-navy text-white p-6 shadow-xl">
                            <p className="text-3xl font-extrabold text-orange">{about.badgeTitle}</p>
                            <p className="text-sm text-slate-200 mt-1">{about.badgeSubtitle}</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
