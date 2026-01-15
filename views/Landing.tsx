import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import ProfessionalIntro from './components/ProfessionalIntro';
import Features from './components/Features';
import PlatformTour from './components/PlatformTour';
import BeforeAfter from './components/BeforeAfter';
import Testimonials from './components/Testimonials';
import FinalCta from './components/FinalCta';
import Footer from './components/Footer';

interface LandingProps {
  onNavigateToLogin: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigateToLogin }) => {
  const whatsappLink =
    'https://wa.me/553592122422?text=Quero%20saber%20mais%20sobre%20a%20consultoria%20personalizada';

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-brand-500 selection:text-white font-sans">
      <Navbar onNavigateToLogin={onNavigateToLogin} />

      <main>
        <Hero whatsappLink={whatsappLink} />
        <Marquee />
        <ProfessionalIntro />
        <Features />
        <PlatformTour />
        <BeforeAfter />
        <Testimonials />
        <FinalCta onNavigateToLogin={onNavigateToLogin} whatsappLink={whatsappLink} />
      </main>

      <Footer />
    </div>
  );
};
