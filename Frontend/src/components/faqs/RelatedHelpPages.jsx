import { Link } from 'react-router-dom'
import { ArrowRight, Mail, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { RELATED_HELP_PAGES } from '../../data/faqs'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  truck: Truck,
  rotate: RotateCcw,
  shield: ShieldCheck,
  mail: Mail,
}

export function RelatedHelpPages() {
  return (
    <section className="border-t border-charcoal/10 bg-beige/32 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Explore Further"
          title="Related Help Pages"
          description="Dive deeper into our delivery, return, warranty, and support resources."
          align="center"
        />

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {RELATED_HELP_PAGES.map((page, index) => {
            const Icon = ICON_MAP[page.iconKey] || Mail
            return (
              <AnimatedSection key={page.id} delay={index * 0.06} className="h-full">
                <Link
                  to={page.to}
                  className="group flex h-full flex-col border border-charcoal/12 bg-cream p-7 transition-colors duration-300 hover:border-walnut"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-walnut/30 text-deep-walnut transition-colors group-hover:border-walnut">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.4} />
                  </span>
                  <h3 className="mt-5 font-serif text-[1.45rem] font-normal leading-snug text-charcoal group-hover:text-deep-walnut">
                    {page.title}
                  </h3>
                  <p className="mt-2 font-sans text-[13.5px] leading-[1.75] text-charcoal/72">
                    {page.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/70 group-hover:text-deep-walnut">
                    <span>Read More</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </span>
                </Link>
              </AnimatedSection>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
