import { Link } from 'react-router-dom'
import { Container } from '../components/common/Container'

export function SectionPlaceholderPage({ eyebrow = 'AUREVA', title, description }) {
  return (
    <section className="flex flex-1 items-center py-24 sm:py-32">
      <Container className="text-center">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
          {eyebrow}
        </p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-lg font-sans text-[14.5px] leading-relaxed text-charcoal/70">
            {description}
          </p>
        )}
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center justify-center border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
          >
            Return Home
          </Link>
        </div>
      </Container>
    </section>
  )
}
