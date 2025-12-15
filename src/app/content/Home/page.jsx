import React from 'react'

// Componentes de Secciones
import HeroCarousel from '@/app/components/Home/HeroCarousel'
import WhoWeAreSection from '@/app/components/About/WhoWeAreSection'
import FeaturedToursCarousel from '@/app/components/Tours/FeaturedToursCarousel'
import WhyChooseUsSection from '@/app/components/Home/WhyChooseUsSection'
import TravelersTestimonialsSection from '@/app/components/Home/TravelersTestimonialsSection'
import ScrollToTop from '@/app/components/reutilizables/ScrollToTop'

// Nuevo Botón

function page() {
  return (
    <div style={{ position: 'relative' }}>
      
      <HeroCarousel/>
      <WhoWeAreSection />
      <FeaturedToursCarousel />
      <WhyChooseUsSection />
      <TravelersTestimonialsSection />
      
      {/* Botón Flotante */}
      <ScrollToTop />

    </div>
  )
}

export default page