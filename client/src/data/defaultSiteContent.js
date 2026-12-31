// Local static fallback content matching the existing Kiteworx website verbatim.
// Used only if the CMS API is temporarily unreachable so the public site never renders blank.
import heroWorkspaceImg from '../assets/images/hero-workspace.webp';
import aboutOfficeImg from '../assets/images/about-office.jpg';
import { workspacesData } from './workspacesData';
import { configurationsData } from './configurationsData';
import { amenitiesData } from './amenitiesData';
import { galleryCategories, galleryData } from './galleryData';
import { faqData } from './faqData';

export const FALLBACK_MEDIA = {
    hero: heroWorkspaceImg,
    about: aboutOfficeImg,
    logo: '/kiteworx.png',
};

export const defaultSiteContent = {
    contentVersion: 0,
    hasSeededContent: false,
    settings: {
        branding: {
            siteName: 'Kiteworx',
            logo: null,
            favicon: null,
            tagline: 'Give Your Business Room to Fly.',
            shortDescription: 'Flexible, fully furnished and professionally designed workspaces for ambitious businesses.',
        },
        location: {
            businessName: 'Kiteworx',
            addressLine:
                'Unit No. 1001, 10th Floor, FBD One Corporate Park, Sector 37, Mathura Road, NH-19, Point Zero, Delhi–Faridabad Border, Faridabad, Haryana – 121003.',
            borderSummary: 'Delhi–Faridabad Border • 5 Mins from Badarpur Metro',
        },
        navigation: {
            headerLinks: [
                { label: 'About Us', href: '#about', order: 1, isVisible: true },
                { label: 'Workspaces', href: '#workspaces', order: 2, isVisible: true },
                { label: 'Amenities', href: '#amenities', order: 3, isVisible: true },
                { label: 'Location', href: '#location', order: 4, isVisible: true },
                { label: 'Gallery', href: '#gallery', order: 5, isVisible: true },
                { label: 'FAQs', href: '#faq', order: 6, isVisible: true },
            ],
            headerCta: { label: 'Book a Tour', href: '#contact' },
            footerQuickLinks: [
                { label: 'Home', href: '#home', order: 1, isVisible: true },
                { label: 'About Us', href: '#about', order: 2, isVisible: true },
                { label: 'Workspaces', href: '#workspaces', order: 3, isVisible: true },
                { label: 'Amenities', href: '#amenities', order: 4, isVisible: true },
                { label: 'Location', href: '#location', order: 5, isVisible: true },
                { label: 'Gallery', href: '#gallery', order: 6, isVisible: true },
                { label: 'Contact Us', href: '#contact', order: 7, isVisible: true },
            ],
        },
        footer: {
            copyrightText: '© 2026 Kiteworx. All Rights Reserved.',
            bottomNote: 'Delhi–Faridabad Border • 5 Mins from Badarpur Metro',
        },
        seo: {
            title: 'Kiteworx – Coworking & Furnished Office Space in Faridabad',
            description:
                'Explore premium, ready-to-move coworking and flexible office spaces at Kiteworx, Delhi–Faridabad border, just five minutes from Badarpur Metro Station.',
        },
        notFound: {
            eyebrow: '404 Error',
            title: 'Page Not Found',
            message: 'The workspace page you are looking for doesn’t exist or has been moved.',
            buttonLabel: 'Back to Kiteworx Home',
        },
    },
    sections: [
        {
            sectionKey: 'hero',
            displayOrder: 1,
            isVisible: true,
            data: {
                eyebrow: '',
                headline: 'Great Work Begins with a Great Workspace.',
                subtitle:
                    'Fully furnished, flexible and ready-to-move office spaces at the Delhi–Faridabad border. Designed for ambitious businesses and teams that are ready to grow.',
                backgroundMedia: null,
                backgroundAlt: 'Kiteworx modern furnished coworking office space',
                primaryCta: { label: 'Book a Tour', href: '#contact' },
                secondaryCta: { label: 'Explore Workspaces', href: '#workspaces' },
                highlights: [
                    { value: '6,200', label: 'sq. ft.' },
                    { value: '105', label: 'workstations' },
                    { value: '5-minute', label: 'walk from the metro' },
                ],
            },
        },
        {
            sectionKey: 'about',
            displayOrder: 2,
            isVisible: true,
            data: {
                eyebrow: 'About Kiteworx',
                title: 'Your Ambition. Our Space.',
                paragraphs: [
                    'At Kiteworx, we believe a workspace should do more than accommodate your team. It should inspire ideas, encourage collaboration and create an environment where businesses can thrive.',
                    'Strategically located at Point Zero on the Delhi–Faridabad border, Kiteworx offers thoughtfully designed, fully furnished office spaces with flexible seating configurations and modern business amenities.',
                    'Whether you are launching a startup, establishing a regional office or expanding an established business, Kiteworx gives you the space to work, connect and grow with confidence.',
                ],
                pullQuote: 'Move in. Get productive. Grow at your own pace.',
                imageMedia: null,
                imageAlt: 'Kiteworx interior workspace',
                badgeTitle: 'Point Zero',
                badgeSubtitle: 'Delhi–Faridabad Border, NH-19',
            },
        },
        {
            sectionKey: 'workspaces',
            displayOrder: 3,
            isVisible: true,
            data: { eyebrow: 'Our Workspaces', title: 'Different Teams. Different Needs. One Destination.', subtitle: '' },
        },
        {
            sectionKey: 'configurations',
            displayOrder: 4,
            isVisible: true,
            data: {
                eyebrow: 'Flexible Office Configurations',
                title: 'A Workspace That Grows with You.',
                subtitle: 'From emerging businesses to large corporate teams, our flexible office configurations are designed to accommodate your evolving requirements.',
                disclaimer: 'Seating configurations can be optimised according to your business requirements, subject to layout feasibility and availability.',
            },
        },
        {
            sectionKey: 'amenities',
            displayOrder: 5,
            isVisible: true,
            data: {
                eyebrow: 'Amenities & Facilities',
                title: 'Everything You Need to Do Your Best Work.',
                subtitle: 'Focus on your business while enjoying a workspace equipped with essential facilities, thoughtful interiors and modern infrastructure.',
            },
        },
        {
            sectionKey: 'location',
            displayOrder: 6,
            isVisible: true,
            data: {
                eyebrow: 'Location Advantage',
                title: 'Connected to Everything That Matters.',
                subtitle: 'Located at Point Zero, on Mathura Road (NH-19), Kiteworx offers excellent accessibility between Delhi and Faridabad, making everyday commuting convenient for your employees, clients and business associates.',
                highlights: [
                    { iconKey: 'TrainFront', text: '5-minute walk from Badarpur Metro Station' },
                    { iconKey: 'Navigation', text: 'Direct accessibility via Mathura Road (NH-19)' },
                    { iconKey: 'MapPin', text: 'Strategically located at Point Zero, Delhi–Faridabad border' },
                    { iconKey: 'Building', text: 'Located within FBD One Corporate Park, Sector 37' },
                ],
                mapTitle: 'Kiteworx Location Map',
                mapEmbedUrl: 'https://www.google.com/maps?q=FBD+One+Corporate+Park+Sector+37+Faridabad&output=embed',
            },
        },
        {
            sectionKey: 'who_we_cater_to',
            displayOrder: 7,
            isVisible: true,
            data: {
                eyebrow: 'Who We Cater To',
                title: 'Built for Businesses of Every Kind.',
                subtitle: 'Whatever your industry or stage of growth, Kiteworx offers the flexibility to create a workspace that works for your business.',
                sectors: [
                    'Startups & Entrepreneurs',
                    'IT & Technology Companies',
                    'BPO & KPO Companies',
                    'Media & Creative Agencies',
                    'Banks & Financial Institutions',
                    'Training Institutes',
                    'Corporate Enterprises',
                    'Consulting Firms',
                    'Expanding Business Teams',
                ].map((label, idx) => ({ label, order: idx + 1 })),
            },
        },
        {
            sectionKey: 'why_choose_us',
            displayOrder: 8,
            isVisible: true,
            data: {
                eyebrow: 'Why Choose Kiteworx?',
                title: 'More Than an Office. An Advantage for Your Business.',
                reasons: [
                    { title: 'Ready from Day One', description: 'Move into a recently furnished professional workspace without the complexities of setting up a conventional office.', order: 1 },
                    { title: 'Flexibility to Scale', description: 'Choose a workspace configuration that suits your current team size and evolving business requirements.', order: 2 },
                    { title: 'A Strategic Business Address', description: 'Benefit from a well-connected commercial location at the intersection of Delhi and Faridabad.', order: 3 },
                    { title: 'Professional Business Environment', description: 'Create the right impression with thoughtfully designed interiors, executive cabins, reception and meeting facilities.', order: 4 },
                    { title: 'Simplified Office Setup', description: 'Avoid the time and effort involved in furnishing and setting up an office from scratch.', order: 5 },
                    { title: 'Designed Around Productivity', description: 'Enjoy a balanced environment that supports focused work, collaboration and meaningful business interactions.', order: 6 },
                ],
            },
        },
        {
            sectionKey: 'gallery',
            displayOrder: 9,
            isVisible: true,
            data: { eyebrow: 'Gallery', title: 'Experience the Space Before You Move In.', subtitle: '' },
        },
        {
            sectionKey: 'faq',
            displayOrder: 10,
            isVisible: true,
            data: { eyebrow: 'Frequently Asked Questions', title: 'Everything You Need to Know.', subtitle: '' },
        },
        {
            sectionKey: 'contact',
            displayOrder: 11,
            isVisible: true,
            data: {
                eyebrow: 'Contact Us',
                title: 'Your Next Business Address Awaits.',
                subtitle: 'Discover a workspace that matches your ambition. Schedule a personalised tour of Kiteworx today.',
                customOptionLabel: 'Custom Requirement',
                submitButtonLabel: 'Schedule My Workspace Tour',
                successMessage: 'Thank you! Your workspace tour request has been received. Our team will reach out shortly.',
            },
        },
    ],
    workspaces: workspacesData.map((w, idx) => ({
        id: w.id,
        slug: w.id,
        title: w.title,
        description: w.description,
        fallbackImage: w.image,
        imageMedia: null,
        imageAlt: w.title,
        isFeaturedWide: w.span === 'lg:col-span-2',
        displayOrder: idx + 1,
    })),
    configurations: configurationsData.map((c, idx) => ({
        id: c.seats,
        seats: c.seats,
        label: c.label,
        dropdownLabel: `${c.seats} Workstations (${c.label})`,
        badge: c.badge,
        isDefaultSelected: c.seats === '25',
        showInEnquiryForm: true,
        displayOrder: idx + 1,
    })),
    amenities: amenitiesData.map((a, idx) => ({
        id: `fallback-amenity-${idx}`,
        title: a.title,
        iconKey: a.icon,
        displayOrder: idx + 1,
    })),
    galleryCategories: galleryCategories
        .filter((c) => c !== 'All')
        .map((name, idx) => ({ id: name, name, slug: name.toLowerCase().replace(/\s+/g, '-'), displayOrder: idx + 1 })),
    galleryItems: galleryData.map((g, idx) => ({
        id: String(g.id),
        title: g.title,
        categoryId: g.category,
        categoryName: g.category,
        fallbackImage: g.image,
        imageMedia: null,
        imageAlt: g.title,
        displayOrder: idx + 1,
    })),
    faqs: faqData.map((f, idx) => ({
        id: `fallback-faq-${idx}`,
        question: f.question,
        answer: f.answer,
        displayOrder: idx + 1,
    })),
};
