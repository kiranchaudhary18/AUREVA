import { Link } from 'react-router-dom'
import { Container } from '../components/common/Container'

export function NotFoundPage() {
  return (
    <section className="flex flex-1 items-center py-24 sm:py-32">
      <Container className="text-center">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
          Error 404
        </p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-6xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-5 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/70">
          The page you are looking for is unavailable or has been moved.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
          >
            Back to Aureva
          </Link>
        </div>
      </Container>
    </section>
  )
}
