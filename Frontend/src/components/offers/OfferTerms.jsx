import { Info } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function OfferTerms({ offer }) {
  const terms = Array.isArray(offer.terms) ? offer.terms : []
  if (terms.length === 0) return null

  return (
    <section className="border-t border-charcoal/10 bg-beige/32 py-16 sm:py-20">
      <Container>
        <AnimatedSection className="mx-auto max-w-4xl border border-charcoal/12 bg-cream p-8 sm:p-10">
          <div className="flex items-center gap-3">
            <Info
              className="h-4.5 w-4.5 shrink-0 text-deep-walnut"
              strokeWidth={1.5}
            />
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Campaign Notes &amp; Terms
            </p>
          </div>

          <h2 className="mt-3 font-serif text-[1.9rem] font-normal leading-snug text-charcoal sm:text-[2.2rem]">
            Good to Know
          </h2>

          <ul className="mt-6 space-y-3 border-t border-charcoal/10 pt-5">
            {terms.map((term) => (
              <li
                key={term}
                className="flex items-start gap-3 font-sans text-[14px] leading-[1.8] text-charcoal/76"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
                />
                <span>{term}</span>
              </li>
            ))}
          </ul>
        </AnimatedSection>
      </Container>
    </section>
  )
}
