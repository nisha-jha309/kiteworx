import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import ResponsiveImage from '../common/ResponsiveImage';
import { useSiteContent } from '../../context/SiteContentContext';
import { galleryData } from '../../data/galleryData';

const FALLBACK_BY_CATEGORY = Object.fromEntries(galleryData.map((g) => [g.category.toLowerCase(), g.image]));

export default function GallerySection() {
    const { content, getSection } = useSiteContent();
    const heading = getSection('gallery');
    const items = content.galleryItems || [];
    const categories = ['All', ...(content.galleryCategories || []).map((c) => c.name)];

    const [activeCategory, setActiveCategory] = useState('All');
    const [lightboxImg, setLightboxImg] = useState(null);

    useEffect(() => {
        if (activeCategory !== 'All' && !categories.includes(activeCategory)) {
            setActiveCategory('All');
        }
    }, [activeCategory, categories]);

    if (items.length === 0) return null;

    const filtered =
        activeCategory === 'All'
            ? items
            : items.filter((img) => img.categoryName === activeCategory);

    return (
        <section id="gallery" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow={heading.eyebrow}
                    title={heading.title}
                    subtitle={heading.subtitle || undefined}
                />

                <div className="mt-8 flex flex-wrap justify-center gap-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                                activeCategory === cat
                                    ? 'bg-navy text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((item) => {
                        const fallbackSrc =
                            item.fallbackImage ||
                            FALLBACK_BY_CATEGORY[(item.categoryName || '').toLowerCase()] ||
                            '';
                        const hasImage = Boolean(item.imageMedia?.url || fallbackSrc);
                        return (
                            <div
                                key={item.id}
                                onClick={() => hasImage && setLightboxImg({ ...item, fallbackSrc })}
                                className="group cursor-pointer overflow-hidden rounded-2xl relative h-64 bg-slate-200"
                            >
                                {hasImage && (
                                    <ResponsiveImage
                                        media={item.imageMedia}
                                        fallbackSrc={fallbackSrc}
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        alt={item.imageAlt || item.title}
                                        className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                                    />
                                )}
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-dark/90 to-transparent p-4 text-white">
                                    <p className="text-xs text-orange font-semibold">{item.categoryName}</p>
                                    <p className="text-sm font-bold">{item.title}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {lightboxImg && (
                <div
                    onClick={() => setLightboxImg(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setLightboxImg(null)}
                            className="absolute -top-10 right-0 text-white hover:text-orange"
                            aria-label="Close lightbox"
                        >
                            <X size={28} />
                        </button>
                        <ResponsiveImage
                            media={lightboxImg.imageMedia}
                            fallbackSrc={lightboxImg.fallbackSrc}
                            sizes="(max-width: 1024px) 95vw, 896px"
                            alt={lightboxImg.imageAlt || lightboxImg.title}
                            eager
                            className="w-full max-h-[80vh] object-contain rounded-xl"
                        />
                        <p className="mt-3 text-center text-white font-semibold">{lightboxImg.title}</p>
                    </div>
                </div>
            )}
        </section>
    );
}
