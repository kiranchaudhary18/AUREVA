import { FileText, ShieldCheck, Wallet } from 'lucide-react'
import { REFUND_INFO_POINTS } from '../../data/returnExchangeInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  shield: ShieldCheck,
  file: FileText,
  wallet: Wallet,
}

export function RefundInfoSection() {
  return (
    <section className="border-b border-charcoal/10 bg-beige/32 py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-5xl">
          <SectionHeading
            eyebrow="Refunds"
            title="Refunds & Payment Information"
            description="Refund arrangements depend on the approved request and applicable policy."
            align="center"
          />

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-16">
            {REFUND_INFO_POINTS.map((item, index) => {
              const Icon = ICON_MAP[item.iconKey] || ShieldCheck
              return (
                <AnimatedSection key={item.id} delay={index * 0.08} className="h-full">
                  <article className="flex h-full flex-col border border-charcoal/12 bg-cream p-8">
                    <span className="inline-flex h-11 w-11 items-center justify-center border border-walnut/30 text-deep-walnut">
                      <Icon className="h-5 w-5" strokeWidth={1.4} />
                    </span>
                    <h3 className="mt-6 font-serif text-[1.5rem] font-normal leading-snug text-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-3 font-sans text-[14px] leading-[1.82] text-charcoal/74">
                      {item.description}
                    </p>
                  </article>
                </AnimatedSection>
              )
            })}
          </div>

          <AnimatedSection delay={0.18} className="mt-8 border border-charcoal/10 bg-cream/75 px-6 py-4 text-center sm:px-8">
            <p className="font-sans text-[13px] leading-relaxed text-charcoal/72">
              This storefront preview does not process live payments or refunds.
              Specific refund processing timelines, deductions, or payment
              conditions will be communicated directly by support when finalized.
            </p>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
