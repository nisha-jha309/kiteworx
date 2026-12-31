import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { getPublicSiteContent, resolveMediaUrl } from '../services/api';
import { defaultSiteContent } from '../data/defaultSiteContent';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
    const [content, setContent] = useState(defaultSiteContent);
    const [isLoading, setIsLoading] = useState(true);
    const [isPreview, setIsPreview] = useState(false);
    const [usingFallback, setUsingFallback] = useState(false);

    useEffect(() => {
        let active = true;
        const params = new URLSearchParams(window.location.search);
        const previewToken = params.get('previewToken') || undefined;

        getPublicSiteContent(previewToken)
            .then((res) => {
                if (!active) return;
                const payload = res.data?.data;
                if (payload?.hasSeededContent) {
                    setContent({
                        ...defaultSiteContent,
                        ...payload,
                        settings: payload.settings || defaultSiteContent.settings,
                        sections: Array.isArray(payload.sections) ? payload.sections : defaultSiteContent.sections,
                    });
                    setIsPreview(Boolean(res.data?.isPreview));
                    setUsingFallback(false);
                } else {
                    setUsingFallback(true);
                }
            })
            .catch(() => {
                if (!active) return;
                // Keep static fallback content so public website never fails to render
                setUsingFallback(true);
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    // Keep document <title>, <meta description>, Open Graph tags, and favicon synced with CMS SEO settings
    useEffect(() => {
        const setMeta = (attr, key, value) => {
            if (!value) return;
            let meta = document.querySelector(`meta[${attr}="${key}"]`);
            if (!meta) {
                meta = document.createElement('meta');
                meta.setAttribute(attr, key);
                document.head.appendChild(meta);
            }
            meta.setAttribute('content', value);
        };

        const seo = content?.settings?.seo;
        if (seo?.title) {
            document.title = seo.title;
            setMeta('property', 'og:title', seo.title);
        }
        if (seo?.description) {
            setMeta('name', 'description', seo.description);
            setMeta('property', 'og:description', seo.description);
        }
        const ogUrl = seo?.ogImage?.url;
        if (ogUrl) {
            setMeta('property', 'og:image', resolveMediaUrl(ogUrl));
        }
        const favUrl = content?.settings?.branding?.favicon?.url;
        if (favUrl) {
            const link = document.querySelector('link[rel="icon"]');
            if (link) {
                link.setAttribute('href', resolveMediaUrl(favUrl));
                link.removeAttribute('type');
            }
        }
    }, [content?.settings]);

    const sectionMap = useMemo(() => {
        const map = {};
        for (const sec of content.sections || []) {
            map[sec.sectionKey] = sec;
        }
        return map;
    }, [content.sections]);

    const value = useMemo(
        () => ({
            content,
            sectionMap,
            isLoading,
            isPreview,
            usingFallback,
            getSection: (key) => sectionMap[key]?.data || defaultSiteContent.sections.find((s) => s.sectionKey === key)?.data || {},
        }),
        [content, sectionMap, isLoading, isPreview, usingFallback]
    );

    return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
    const ctx = useContext(SiteContentContext);
    if (!ctx) {
        return {
            content: defaultSiteContent,
            sectionMap: Object.fromEntries(defaultSiteContent.sections.map((s) => [s.sectionKey, s])),
            isLoading: false,
            isPreview: false,
            usingFallback: true,
            getSection: (key) => defaultSiteContent.sections.find((s) => s.sectionKey === key)?.data || {},
        };
    }
    return ctx;
}
