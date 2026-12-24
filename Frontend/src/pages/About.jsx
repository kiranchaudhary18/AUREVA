import { AboutCategories } from '../components/about/AboutCategories'
import { AboutHero } from '../components/about/AboutHero'
import { BrandPromise } from '../components/about/BrandPromise'
import { BrandStory } from '../components/about/BrandStory'
import { DesignApproach } from '../components/about/DesignApproach'
import { PhilosophySection } from '../components/about/PhilosophySection'
import { Newsletter } from '../components/home/Newsletter'

export function About() {
  return (
    <>
      <AboutHero />
      <BrandStory />
      <PhilosophySection />
      <DesignApproach />
      <AboutCategories />
      <BrandPromise />
      <Newsletter
        eyebrow="The Aureva Journal"
        title="Stay Inspired."
        description="Discover new arrivals, thoughtful spaces and design inspiration."
      />
    </>
  )
}
