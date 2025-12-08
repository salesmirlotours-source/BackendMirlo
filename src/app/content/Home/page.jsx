import React from 'react'
import HeroCarousel from '@/app/components/Home/HeroCarousel'
import WhoWeAreSection from '@/app/components/About/WhoWeAreSection'
import FeaturedToursCarousel from '@/app/components/Tours/FeaturedToursCarousel'
import WhyChooseUsSection from '@/app/components/Home/WhyChooseUsSection'
import TravelersTestimonialsSection from '@/app/components/Home/TravelersTestimonialsSection'

function page() {
  return (
    <div>
      
      <HeroCarousel/>
      <WhoWeAreSection />
      <FeaturedToursCarousel />
      <WhyChooseUsSection />
      <TravelersTestimonialsSection />
      

    </div>
  )
}

export default page
