import { z } from 'zod';
import { ALLOWED_ICON_KEYS, CONTENT_STATUSES, UPLOAD_FOLDERS } from '../utils/constants.js';
import { isSafeGoogleMapsEmbedUrl, isSafeHref } from '../utils/sanitize.js';

const safeObjectIdOrNull = z
    .union([
        z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Invalid media reference.'),
        z.literal(''),
        z.null(),
    ])
    .optional()
    .transform((v) => (!v ? null : v));

const safeObjectIdRequired = z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, 'Please select a valid item.');

const safeHrefSchema = z
    .string()
    .trim()
    .min(1, 'Link is required.')
    .max(300)
    .refine(isSafeHref, 'Link must start with #, /, http://, or https://.');

const navLinkSchema = z.object({
    label: z.string().trim().min(1).max(40),
    href: safeHrefSchema,
    order: z.number().int().min(0).max(100).default(0),
    isVisible: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
    branding: z.object({
        siteName: z.string().trim().min(1).max(80),
        logoMediaId: safeObjectIdOrNull,
        faviconMediaId: safeObjectIdOrNull,
        tagline: z.string().trim().max(120).default(''),
        shortDescription: z.string().trim().max(300).default(''),
    }),
    location: z.object({
        businessName: z.string().trim().min(1).max(80),
        addressLine: z.string().trim().min(5).max(400),
        borderSummary: z.string().trim().max(140).default(''),
    }),
    navigation: z.object({
        headerLinks: z.array(navLinkSchema).max(12),
        headerCta: z.object({
            label: z.string().trim().min(1).max(40),
            href: safeHrefSchema,
        }),
        footerQuickLinks: z.array(navLinkSchema).max(14),
    }),
    footer: z.object({
        copyrightText: z.string().trim().min(1).max(140),
        bottomNote: z.string().trim().max(160).default(''),
    }),
    seo: z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(300).default(''),
        ogImageMediaId: safeObjectIdOrNull,
    }),
    notFound: z.object({
        eyebrow: z.string().trim().max(40).default('404 Error'),
        title: z.string().trim().min(1).max(80),
        message: z.string().trim().max(260).default(''),
        buttonLabel: z.string().trim().min(1).max(50),
    }),
});

export const sectionPayloadSchemas = {
    hero: z.object({
        eyebrow: z.string().trim().max(140).optional().default(''),
        headline: z.string().trim().min(1, 'Headline is required.').max(140),
        subtitle: z.string().trim().max(400).default(''),
        backgroundMediaId: safeObjectIdOrNull,
        backgroundAlt: z.string().trim().max(200).default(''),
        primaryCta: z.object({ label: z.string().trim().min(1).max(40), href: safeHrefSchema }),
        secondaryCta: z.object({ label: z.string().trim().min(1).max(40), href: safeHrefSchema }),
        highlights: z
            .array(
                z.object({
                    value: z.string().trim().min(1).max(30),
                    label: z.string().trim().min(1).max(60),
                })
            )
            .max(6),
    }),
    about: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        paragraphs: z.array(z.string().trim().min(1).max(600)).min(1).max(6),
        pullQuote: z.string().trim().max(200).default(''),
        imageMediaId: safeObjectIdOrNull,
        imageAlt: z.string().trim().max(200).default(''),
        badgeTitle: z.string().trim().max(40).default(''),
        badgeSubtitle: z.string().trim().max(80).default(''),
    }),
    workspaces: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).optional().default(''),
    }),
    configurations: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).optional().default(''),
        disclaimer: z.string().trim().max(300).optional().default(''),
    }),
    amenities: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).optional().default(''),
    }),
    location: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(500).default(''),
        highlights: z
            .array(
                z.object({
                    iconKey: z.enum(ALLOWED_ICON_KEYS),
                    text: z.string().trim().min(1).max(160),
                })
            )
            .max(8),
        mapTitle: z.string().trim().max(100).default('Kiteworx Location Map'),
        mapEmbedUrl: z
            .string()
            .trim()
            .refine(isSafeGoogleMapsEmbedUrl, 'Map embed URL must be a valid https://www.google.com/maps link.'),
    }),
    who_we_cater_to: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).default(''),
        sectors: z
            .array(
                z.object({
                    label: z.string().trim().min(1).max(80),
                    order: z.number().int().min(0).max(100).default(0),
                })
            )
            .max(24),
    }),
    why_choose_us: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        reasons: z
            .array(
                z.object({
                    title: z.string().trim().min(1).max(90),
                    description: z.string().trim().min(1).max(320),
                    order: z.number().int().min(0).max(100).default(0),
                })
            )
            .max(12),
    }),
    gallery: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).optional().default(''),
    }),
    faq: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).optional().default(''),
    }),
    contact: z.object({
        eyebrow: z.string().trim().max(60).default(''),
        title: z.string().trim().min(1).max(120),
        subtitle: z.string().trim().max(400).default(''),
        customOptionLabel: z.string().trim().max(60).default('Custom Requirement'),
        submitButtonLabel: z.string().trim().min(1).max(60).default('Schedule My Workspace Tour'),
        successMessage: z.string().trim().max(260).default('Thank you! Your workspace tour request has been received. Our team will reach out shortly.'),
    }),
};

export const workspaceSchema = z.object({
    title: z.string().trim().min(2).max(80),
    slug: z.string().trim().max(80).optional(),
    description: z.string().trim().min(5).max(450),
    imageMediaId: safeObjectIdOrNull,
    imageAlt: z.string().trim().max(200).optional().default(''),
    isFeaturedWide: z.boolean().optional().default(false),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
});

export const configurationSchema = z.object({
    seats: z.coerce.number().int().min(1, 'Seats must be at least 1.').max(10000),
    label: z.string().trim().min(2).max(100),
    dropdownLabel: z.string().trim().max(120).optional().default(''),
    badge: z.string().trim().max(40).optional().default(''),
    isDefaultSelected: z.boolean().optional().default(false),
    showInEnquiryForm: z.boolean().optional().default(true),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
});

export const amenitySchema = z.object({
    title: z.string().trim().min(2).max(80),
    iconKey: z.enum(ALLOWED_ICON_KEYS, { message: 'Please pick a valid icon from the icon picker.' }),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
});

export const galleryCategorySchema = z.object({
    name: z.string().trim().min(2).max(50),
    slug: z.string().trim().max(60).optional(),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    isActive: z.boolean().optional().default(true),
});

export const galleryItemSchema = z.object({
    title: z.string().trim().min(2).max(100),
    categoryId: safeObjectIdRequired,
    imageMediaId: safeObjectIdOrNull,
    imageAlt: z.string().trim().max(200).optional().default(''),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
});

export const faqSchema = z.object({
    question: z.string().trim().min(5).max(250),
    answer: z.string().trim().min(5).max(1500),
    displayOrder: z.number().int().min(0).max(1000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
});

export const mediaMetaSchema = z.object({
    altText: z.string().trim().max(200).optional(),
    caption: z.string().trim().max(300).optional(),
    folder: z.enum(UPLOAD_FOLDERS).optional(),
});

export const reorderSchema = z.object({
    ids: z.array(z.string().trim().min(1)).min(1).max(200),
});
