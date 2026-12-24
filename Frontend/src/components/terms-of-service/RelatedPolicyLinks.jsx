import { Link } from 'react-router-dom'
import {
  ArrowRight,
  HelpCircle,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { RELATED_POLICY_LINKS } from '../../data/termsOfService'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  lock: Lock,
  rotate: RotateCcw,
  truck: Truck,
  shield: ShieldCheck,
  help: HelpCircle,
}

export function RelatedPolicyLinks() {
  return (
    <section className="border-t border-charcoal/10 bg-beige/32 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Related Documents"
          title="Policies & Helpful Resources"
          description="Explore our companion legal, delivery, return, warranty, and support pages."
          align="center"
        />

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-5">
          {RELATED_POLICY_LINKS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || HelpCircle
            return (
              <AnimatedSection key={item.id} delay={index * 0.05} className="h-full">
                <Link
                  to={item.to}
                  className="group flex h-full flex-col border border-charcoal/12 bg-cream p-6 transition-colors duration-300 hover:border-walnut"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-walnut/30 text-deep-walnut transition-colors group-hover:border-walnut">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.4} />
                  </span>
                  <h3 className="mt-5 font-serif text-[1.35rem] font-normal leading-snug text-charcoal group-hover:text-deep-walnut">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-[13px] leading-[1.7] text-charcoal/72">
                    {item.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/70 group-hover:text-deep-walnut">
                    <span>Open</span>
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
