import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import finalBannerImage from '../assets/images/hero.jpg'
import { AnimatedSection } from '../components/common/AnimatedSection'
import { Container } from '../components/common/Container'
import { InteriorGallery } from '../components/showrooms/InteriorGallery'
import { ShowroomExperience } from '../components/showrooms/ShowroomExperience'
import { ShowroomFAQ } from '../components/showrooms/ShowroomFAQ'
import { ShowroomHighlights } from '../components/showrooms/ShowroomHighlights'
import { ShowroomInquiryForm } from '../components/showrooms/ShowroomInquiryForm'
import { ShowroomLocations } from '../components/showrooms/ShowroomLocations'
import { ShowroomsHero } from '../components/showrooms/ShowroomsHero'

export function Showrooms() {
  const scrollToExperience = () => {
    document
      .getElementById('showroom-experience')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const scrollToInquiry = () => {
    document
      .getElementById('showroom-inquiry')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="bg-cream">
      <ShowroomsHero onExploreClick={scrollToExperience} />

      <ShowroomExperience />

      <ShowroomLocations onNotifyClick={scrollToInquiry} />

      <ShowroomHighlights />

      <InteriorGallery />

      <ShowroomInquiryForm />

      <ShowroomFAQ />

      {/* Final CTA Banner */}
      <section className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[520px]">
        <img
          src={finalBannerImage}
          alt="Luxury minimalist living room bathed in warm sunlight"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(41,37,31,0.52) 0%, rgba(41,37,31,0.68) 100%)',
          }}
        />
        <Container className="relative z-10 py-20 text-center">
          <AnimatedSection className="mx-auto max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige">
              AUREVA &mdash; Furniture &amp; Living
            </p>
            <h2 className="mt-4 font-serif text-[2.6rem] font-normal leading-[1.08] text-cream sm:text-[3.5rem]">
              Beautiful Spaces Begin With Inspiration.
            </h2>
            <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-relaxed text-cream/86">
              Explore the AUREVA collection and discover furniture designed for
              the way you live.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/collections"
                className="group inline-flex items-center gap-3 bg-cream px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
              >
                <span>Explore Collections</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center border border-cream/55 px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:border-cream hover:bg-cream/10"
              >
                Contact Us
              </Link>
            </div>
          </AnimatedSection>
        </Container>
      </section>
    </div>
  )
}
