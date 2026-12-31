import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroBanner from '../components/sections/HeroBanner';
import AboutUs from '../components/sections/About';
import WorkspacesGrid from '../components/sections/WorkspacesGrid';
import OfficeConfigurations from '../components/sections/OfficeConfigurations';
import AmenitiesGrid from '../components/sections/AmenitiesGrid';
import LocationAdvantage from '../components/sections/LocationAdvantage';
import WhoWeCaterTo from '../components/sections/WhoWeCaterTo';
import WhyChooseUs from '../components/sections/WhyChooseUs';
import GallerySection from '../components/sections/GallerySection';
import FaqAccordion from '../components/sections/FaqAccordian';
import ContactSection from '../components/sections/ContactSection';
import PreviewBanner from '../components/common/PreviewBanner';
import { useSiteContent } from '../context/SiteContentContext';

export default function HomePage() {
    const { content, isPreview } = useSiteContent();
    const defaultConfig =
        content.configurations?.find((c) => c.isDefaultSelected) ||
        content.configurations?.[0];
    const [selectedSeats, setSelectedSeats] = useState(defaultConfig?.seats || '25');
    const userSelectedRef = useRef(false);

    useEffect(() => {
        if (!defaultConfig?.seats) return;
        const stillValid =
            selectedSeats === 'Custom' ||
            content.configurations?.some((c) => String(c.seats) === String(selectedSeats));
        if (!userSelectedRef.current || !stillValid) {
            setSelectedSeats(String(defaultConfig.seats));
        }
    }, [defaultConfig?.seats, content.configurations, selectedSeats]);

    const handleSetSelectedSeats = (seats) => {
        userSelectedRef.current = true;
        setSelectedSeats(String(seats));
    };

    const handleSelectConfig = (seats) => {
        handleSetSelectedSeats(seats);
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    };

    const sectionComponents = {
        hero: <HeroBanner key="hero" />,
        about: <AboutUs key="about" />,
        workspaces: <WorkspacesGrid key="workspaces" />,
        configurations: (
            <OfficeConfigurations
                key="configurations"
                selectedSeats={selectedSeats}
                onSelectConfig={handleSelectConfig}
            />
        ),
        amenities: <AmenitiesGrid key="amenities" />,
        location: <LocationAdvantage key="location" />,
        who_we_cater_to: <WhoWeCaterTo key="who_we_cater_to" />,
        why_choose_us: <WhyChooseUs key="why_choose_us" />,
        gallery: <GallerySection key="gallery" />,
        faq: <FaqAccordion key="faq" />,
        contact: (
            <ContactSection
                key="contact"
                selectedSeats={selectedSeats}
                setSelectedSeats={handleSetSelectedSeats}
            />
        ),
    };

    const orderedSections = [...(content.sections || [])]
        .filter((sec) => sec.isVisible !== false && sectionComponents[sec.sectionKey])
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
                {orderedSections.map((sec) => sectionComponents[sec.sectionKey])}
            </main>
            <Footer />
            {isPreview && <PreviewBanner />}
        </div>
    );
}
