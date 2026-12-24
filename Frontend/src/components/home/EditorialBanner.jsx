import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from './InteractiveFurnitureImage'

gsap.registerPlugin(ScrollTrigger)

export function EditorialBanner({ image }) {
  const bannerRef = useRef(null)
  const bgImageRef = useRef(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion || !bannerRef.current || !bgImageRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgImageRef.current,
        { yPercent: -8, scale: 1.12 },
        {
          yPercent: 8,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: bannerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, bannerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={bannerRef}
      className="relative flex min-h-[500px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[560px] lg:min-h-[640px]"
    >
      {/* Interactive Full-Bleed Parallax Background */}
      <div className="absolute inset-0">
        <InteractiveFurnitureImage
          imageId="homepage-editorial-banner"
          image={image}
          imageRef={bgImageRef}
          alt="Minimalist architectural interior with lounge sofa, timber coffee table, arc floor lamp, and leather accent chairs"
          lazy
          cardMode="overlay"
          scrimStyle="linear-gradient(90deg, rgba(41,37,31,0.72) 0%, rgba(41,37,31,0.36) 50%, rgba(41,37,31,0.2) 100%)"
        />
      </div>

      <Container className="pointer-events-none relative z-20 py-20">
        <AnimatedSection className="max-w-xl">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige">
            Design Ethos
          </p>
          <h2 className="mt-4 font-serif text-[2.75rem] font-normal leading-[1.06] text-cream sm:text-[3.5rem] lg:text-[4.15rem]">
            Less, But Better.
          </h2>
          <p className="mt-5 max-w-md font-sans text-[15px] leading-relaxed text-cream/85 sm:text-[15.5px]">
            Discover the beauty of intentional living through timeless furniture
            and thoughtful details.
          </p>
          <div className="pointer-events-auto mt-9 inline-block">
            <Link
              to="/collections"
              className="group inline-flex items-center gap-3 bg-cream px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
            >
              <span>Explore The Collection</span>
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
