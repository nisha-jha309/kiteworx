import SectionHeading from '../common/SectionHeading';
import { useSiteContent } from '../../context/SiteContentContext';
import { getResponsiveImageProps } from '../../utils/mediaUrl';

export default function WorkspacesGrid() {
    const { content, getSection } = useSiteContent();
    const heading = getSection('workspaces');
    const items = content.workspaces || [];

    if (items.length === 0) return null;

    return (
        <section id="workspaces" className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    eyebrow={heading.eyebrow}
                    title={heading.title}
                    subtitle={heading.subtitle || undefined}
                />

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((ws) => {
                        const imgProps = getResponsiveImageProps(ws.imageMedia, ws.fallbackImage, {
                            sizes: ws.isFeaturedWide
                                ? '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 66vw'
                                : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
                            alt: ws.imageAlt || ws.title,
                            eager: false,
                        });
                        const hasImage = Boolean(imgProps.src);
                        return (
                            <div
                                key={ws.id}
                                className={`group relative overflow-hidden rounded-2xl bg-navy min-h-[300px] flex items-end ${ws.isFeaturedWide ? 'lg:col-span-2' : ''}`}
                            >
                                {hasImage && (
                                    <img
                                        {...imgProps}
                                        className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/50 to-transparent" />
                                <div className="relative p-6 text-white">
                                    <h3 className="text-xl font-bold">{ws.title}</h3>
                                    <p className="mt-2 text-sm text-slate-200 leading-relaxed">{ws.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
