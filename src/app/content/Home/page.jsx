"use client";

import React, { useState, useEffect } from 'react';

// Componentes de Secciones
import IntroAnimation from '@/app/components/Home/IntroAnimation';
import HeroCarousel from '@/app/components/Home/HeroCarousel';
import WhoWeAreSection from '@/app/components/About/WhoWeAreSection';
import FeaturedToursCarousel from '@/app/components/Tours/FeaturedToursCarousel';
import WhyChooseUsSection from '@/app/components/Home/WhyChooseUsSection';
import TravelersTestimonialsSection from '@/app/components/Home/TravelersTestimonialsSection';
import ScrollToTop from '@/app/components/reutilizables/ScrollToTop';

function HomePage() {
  const [showIntro, setShowIntro] = useState(true);
  const [contentVisible, setContentVisible] = useState(false);

  // Verificar si ya se mostró la intro en esta sesión
  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem('mirlo-intro-seen');
    if (hasSeenIntro) {
      setShowIntro(false);
      setContentVisible(true);
    }
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem('mirlo-intro-seen', 'true');
    setShowIntro(false);
    setContentVisible(true);
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Animación de intro */}
      {showIntro && <IntroAnimation onComplete={handleIntroComplete} />}

      {/* Contenido principal con fade-in */}
      <div
        style={{
          opacity: contentVisible ? 1 : 0,
          transition: 'opacity 0.8s ease-out',
        }}
      >
        <HeroCarousel />
        <WhoWeAreSection />
        <FeaturedToursCarousel />
        <WhyChooseUsSection />
        <TravelersTestimonialsSection />

        {/* Botón Flotante */}
        <ScrollToTop />
      </div>
    </div>
  );
}

export default HomePage;
