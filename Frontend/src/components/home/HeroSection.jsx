import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from './InteractiveFurnitureImage'

gsap.registerPlugin(ScrollTrigger)

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function HeroSection({ image }) {
  const sectionRef = useRef(null)
  const imageRef = useRef(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion || !sectionRef.current || !imageRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        { yPercent: -4, scale: 1.08 },
        {
          yPercent: 6,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-cream"
      aria-label="Hero"
    >
      <div className="grid min-h-[calc(100svh-118px)] grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Content */}
        <div className="relative z-10 flex flex-col justify-between px-5 py-14 sm:px-8 sm:py-16 lg:col-span-5 lg:py-20 lg:pl-12 lg:pr-10 xl:pl-16 xl:pr-14">
          <div className="hidden lg:block" />

          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
              className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut"
            >
              Autumn &mdash; Winter Collection
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.22, ease: EDITORIAL_EASE }}
              className="mt-5 font-serif text-[2.85rem] font-normal leading-[1.06] tracking-[-0.015em] text-charcoal sm:text-[3.75rem] xl:text-[4.45rem]"
            >
              Where Comfort Meets Timeless Design.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.36, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-md font-sans text-[15px] leading-relaxed text-charcoal/75 sm:text-[15.5px]"
            >
              Discover thoughtfully crafted furniture that transforms everyday
              spaces into extraordinary experiences.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4 sm:gap-5"
            >
              <Link
                to="/collections"
                className="group inline-flex items-center justify-center gap-3 bg-charcoal px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>Explore Collection</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center justify-center border border-charcoal/28 px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-deep-walnut hover:text-deep-walnut"
              >
                Our Story
              </Link>
            </motion.div>
          </div>

          {/* Subtle Collection Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.68, ease: EDITORIAL_EASE }}
            className="mt-12 flex items-center gap-4 border-t border-charcoal/12 pt-5 lg:mt-16"
          >
            <span className="font-sans text-[11px] font-medium tracking-[0.18em] text-charcoal">
              01
            </span>
            <span className="h-px w-10 bg-walnut/70" aria-hidden="true" />
            <span className="font-sans text-[10.5px] uppercase tracking-[0.22em] text-charcoal/65">
              Living Sanctuary &bull; 2026 Edition
            </span>
          </motion.div>
        </div>

        {/* Right Architectural Interior Image with Reveal, Parallax & Hotspots */}
        <div className="relative min-h-[420px] overflow-hidden bg-beige sm:min-h-[520px] lg:col-span-7 lg:min-h-full">
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 1.1, delay: 0.12, ease: EDITORIAL_EASE }}
            className="relative h-full w-full overflow-hidden"
          >
            <InteractiveFurnitureImage
              imageId="homepage-hero"
              image={image}
              imageRef={imageRef}
              alt="Minimalist luxury living room with a curved beige bouclé sofa, walnut coffee table, travertine side table, and warm sunlight"
              focalX={0.72}
              focalY={0.55}
              showHint
            />
          </motion.div>
        </div>
      </div>

      {/* Subtle hairline base */}
      <Container>
        <div className="h-px w-full bg-charcoal/10" />
      </Container>
    </section>
  )
}
