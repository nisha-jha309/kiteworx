import { useState } from 'react';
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

export default function HomePage() {
    const [selectedSeats, setSelectedSeats] = useState('25');

    const handleSelectConfig = (seats) => {
        setSelectedSeats(String(seats));
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
                <HeroBanner />
                <AboutUs />
                <WorkspacesGrid />
                <OfficeConfigurations
                    selectedSeats={selectedSeats}
                    onSelectConfig={handleSelectConfig}
                />
                <AmenitiesGrid />
                <LocationAdvantage />
                <WhoWeCaterTo />
                <WhyChooseUs />
                <GallerySection />
                <FaqAccordion />
                <ContactSection selectedSeats={selectedSeats} setSelectedSeats={setSelectedSeats} />
            </main>
            <Footer />
        </div>
    );
}