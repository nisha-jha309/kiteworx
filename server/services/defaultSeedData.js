// Exact default content extracted from the existing Kiteworx website source code.
// Used by scripts/seedContent.js for idempotent initial seeding.

export const buildDefaultSettings = ({ logoMediaId = null, faviconMediaId = null } = {}) => ({
    branding: {
        siteName: 'Kiteworx',
        logoMediaId,
        faviconMediaId,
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
        ogImageMediaId: null,
    },
    notFound: {
        eyebrow: '404 Error',
        title: 'Page Not Found',
        message: 'The workspace page you are looking for doesn’t exist or has been moved.',
        buttonLabel: 'Back to Kiteworx Home',
    },
});

export const buildDefaultSections = ({ heroMediaId = null, aboutMediaId = null } = {}) => [
    {
        sectionKey: 'hero',
        label: 'Hero Banner',
        displayOrder: 1,
        isVisible: true,
        data: {
            eyebrow: '',
            headline: 'Great Work Begins with a Great Workspace.',
            subtitle:
                'Fully furnished, flexible and ready-to-move office spaces at the Delhi–Faridabad border. Designed for ambitious businesses and teams that are ready to grow.',
            backgroundMediaId: heroMediaId,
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
        label: 'About Us',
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
            imageMediaId: aboutMediaId,
            imageAlt: 'Kiteworx interior workspace',
            badgeTitle: 'Point Zero',
            badgeSubtitle: 'Delhi–Faridabad Border, NH-19',
        },
    },
    {
        sectionKey: 'workspaces',
        label: 'Our Workspaces',
        displayOrder: 3,
        isVisible: true,
        data: {
            eyebrow: 'Our Workspaces',
            title: 'Different Teams. Different Needs. One Destination.',
            subtitle: '',
        },
    },
    {
        sectionKey: 'configurations',
        label: 'Office Configurations',
        displayOrder: 4,
        isVisible: true,
        data: {
            eyebrow: 'Flexible Office Configurations',
            title: 'A Workspace That Grows with You.',
            subtitle:
                'From emerging businesses to large corporate teams, our flexible office configurations are designed to accommodate your evolving requirements.',
            disclaimer:
                'Seating configurations can be optimised according to your business requirements, subject to layout feasibility and availability.',
        },
    },
    {
        sectionKey: 'amenities',
        label: 'Amenities & Facilities',
        displayOrder: 5,
        isVisible: true,
        data: {
            eyebrow: 'Amenities & Facilities',
            title: 'Everything You Need to Do Your Best Work.',
            subtitle:
                'Focus on your business while enjoying a workspace equipped with essential facilities, thoughtful interiors and modern infrastructure.',
        },
    },
    {
        sectionKey: 'location',
        label: 'Location Advantage',
        displayOrder: 6,
        isVisible: true,
        data: {
            eyebrow: 'Location Advantage',
            title: 'Connected to Everything That Matters.',
            subtitle:
                'Located at Point Zero, on Mathura Road (NH-19), Kiteworx offers excellent accessibility between Delhi and Faridabad, making everyday commuting convenient for your employees, clients and business associates.',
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
        label: 'Who We Cater To',
        displayOrder: 7,
        isVisible: true,
        data: {
            eyebrow: 'Who We Cater To',
            title: 'Built for Businesses of Every Kind.',
            subtitle:
                'Whatever your industry or stage of growth, Kiteworx offers the flexibility to create a workspace that works for your business.',
            sectors: [
                { label: 'Startups & Entrepreneurs', order: 1 },
                { label: 'IT & Technology Companies', order: 2 },
                { label: 'BPO & KPO Companies', order: 3 },
                { label: 'Media & Creative Agencies', order: 4 },
                { label: 'Banks & Financial Institutions', order: 5 },
                { label: 'Training Institutes', order: 6 },
                { label: 'Corporate Enterprises', order: 7 },
                { label: 'Consulting Firms', order: 8 },
                { label: 'Expanding Business Teams', order: 9 },
            ],
        },
    },
    {
        sectionKey: 'why_choose_us',
        label: 'Why Choose Kiteworx',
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
        label: 'Gallery',
        displayOrder: 9,
        isVisible: true,
        data: {
            eyebrow: 'Gallery',
            title: 'Experience the Space Before You Move In.',
            subtitle: '',
        },
    },
    {
        sectionKey: 'faq',
        label: 'Frequently Asked Questions',
        displayOrder: 10,
        isVisible: true,
        data: {
            eyebrow: 'Frequently Asked Questions',
            title: 'Everything You Need to Know.',
            subtitle: '',
        },
    },
    {
        sectionKey: 'contact',
        label: 'Contact Us',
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
];

export const defaultAmenities = [
    { title: 'Fully Furnished Offices', iconKey: 'Armchair', displayOrder: 1 },
    { title: '24/7 Power Backup', iconKey: 'Zap', displayOrder: 2 },
    { title: 'Meeting Rooms', iconKey: 'Users', displayOrder: 3 },
    { title: 'Boardroom', iconKey: 'Presentation', displayOrder: 4 },
    { title: 'Cafeteria', iconKey: 'Coffee', displayOrder: 5 },
    { title: 'Reception Area', iconKey: 'Bell', displayOrder: 6 },
    { title: 'Executive Cabins', iconKey: 'Briefcase', displayOrder: 7 },
    { title: '7 Modern Elevators', iconKey: 'ArrowUpDown', displayOrder: 8 },
    { title: 'Landscaped Surroundings', iconKey: 'Trees', displayOrder: 9 },
    { title: 'Metro Connectivity', iconKey: 'TrainFront', displayOrder: 10 },
    { title: 'Flexible Seating', iconKey: 'LayoutGrid', displayOrder: 11 },
    { title: 'Ready-to-Move Offices', iconKey: 'KeyRound', displayOrder: 12 },
];

export const defaultConfigurations = [
    { seats: 19, label: 'Compact Business Teams', dropdownLabel: '19 Workstations (Compact Team)', badge: 'Startup Ready', isDefaultSelected: false, showInEnquiryForm: true, displayOrder: 1 },
    { seats: 25, label: 'Growing Businesses', dropdownLabel: '25 Workstations (Growing Business)', badge: 'Most Popular', isDefaultSelected: true, showInEnquiryForm: true, displayOrder: 2 },
    { seats: 50, label: 'Established & Expanding Teams', dropdownLabel: '50 Workstations (Expanding Team)', badge: 'Scale-Up', isDefaultSelected: false, showInEnquiryForm: true, displayOrder: 3 },
    { seats: 105, label: 'Large Corporate Office Requirements', dropdownLabel: '105 Workstations (Full Corporate Floor)', badge: 'Full Floor', isDefaultSelected: false, showInEnquiryForm: true, displayOrder: 4 },
];

export const defaultGalleryCategories = [
    { name: 'Reception', slug: 'reception', displayOrder: 1 },
    { name: 'Open Workstations', slug: 'open-workstations', displayOrder: 2 },
    { name: 'Executive Cabins', slug: 'executive-cabins', displayOrder: 3 },
    { name: 'Boardroom', slug: 'boardroom', displayOrder: 4 },
    { name: 'Cafeteria', slug: 'cafeteria', displayOrder: 5 },
    { name: 'Exterior', slug: 'exterior', displayOrder: 6 },
];

export const defaultFaqs = [
    {
        question: 'Where is Kiteworx located?',
        answer: 'Kiteworx is located on the 10th Floor of FBD One Corporate Park, Sector 37, Faridabad, at the Delhi–Faridabad Badarpur border.',
        displayOrder: 1,
    },
    {
        question: 'Is the office fully furnished?',
        answer: 'Yes. Kiteworx offers brand-new, recently furnished, ready-to-move office spaces.',
        displayOrder: 2,
    },
    {
        question: 'What seating configurations are available?',
        answer: 'The workspace has a capacity of 105 seats, with flexible configurations of approximately 19, 25 and 50 workstations.',
        displayOrder: 3,
    },
    {
        question: 'How far is Kiteworx from the nearest metro station?',
        answer: 'Kiteworx is approximately a five-minute walk from Badarpur Metro Station.',
        displayOrder: 4,
    },
    {
        question: 'Are meeting rooms and executive cabins available?',
        answer: 'Yes. The workspace includes executive cabins, boardroom, meeting room, reception and cafeteria facilities.',
        displayOrder: 5,
    },
    {
        question: 'Can I schedule a site visit?',
        answer: 'Yes. Contact our team to arrange a guided tour and discuss your workspace requirements.',
        displayOrder: 6,
    },
];
