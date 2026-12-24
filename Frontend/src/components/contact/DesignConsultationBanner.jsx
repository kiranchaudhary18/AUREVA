import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import bannerImage from '../../assets/images/hero.jpg'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function DesignConsultationBanner() {
  return (
    <section className="relative flex min-h-[440px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[500px]">
      <img
        src={bannerImage}
        alt="Minimalist living room with curved beige sofa, travertine side table, and sculpted walnut coffee table"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(41,37,31,0.78) 0%, rgba(41,37,31,0.48) 58%, rgba(41,37,31,0.28) 100%)',
        }}
      />

      <Container className="relative z-10 py-20">
        <AnimatedSection className="max-w-xl">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige">
            Living Inspiration
          </p>
          <h2 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] text-cream sm:text-[3.35rem]">
            Need Help Designing Your Space?
          </h2>
          <p className="mt-5 max-w-md font-sans text-[15px] leading-relaxed text-cream/86">
            Let us help you discover furniture that complements your lifestyle.
          </p>
          <div className="mt-9">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 bg-cream px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
            >
              <span>Explore Collection</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
