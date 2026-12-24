import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock } from 'lucide-react'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function FeaturedArticle({ article }) {
  if (!article) return null

  return (
    <section
      id="featured-story"
      className="scroll-mt-20 border-b border-charcoal/12 bg-cream py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Asymmetrical Large Magazine Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.78, ease: EDITORIAL_EASE }}
            className="lg:col-span-7"
          >
            <Link
              to={`/journal/${article.slug}`}
              className="group block aspect-[16/11] overflow-hidden bg-beige"
            >
              <img
                src={article.coverImage}
                alt={article.coverAlt || article.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </Link>
          </motion.div>

          {/* Editorial Meta & Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.78, delay: 0.1, ease: EDITORIAL_EASE }}
            className="lg:col-span-5"
          >
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-walnut">
              Editor&apos;s Pick &bull; {article.category}
            </p>

            <h2 className="mt-4 font-serif text-[2.25rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[2.85rem] xl:text-[3.15rem]">
              <Link
                to={`/journal/${article.slug}`}
                className="transition-colors hover:text-deep-walnut"
              >
                {article.title}
              </Link>
            </h2>

            <p className="mt-5 font-sans text-[15px] leading-[1.82] text-charcoal/76">
              {article.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-charcoal/12 py-4 font-sans text-[12px] text-charcoal/65">
              <span>{article.publishedAt}</span>
              <span className="text-charcoal/30">&bull;</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-walnut" strokeWidth={1.45} />
                <span>{article.readingTime}</span>
              </span>
              <span className="text-charcoal/30">&bull;</span>
              <span>{article.author}</span>
            </div>

            <div className="mt-8">
              <Link
                to={`/journal/${article.slug}`}
                className="group inline-flex items-center gap-3 bg-charcoal px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>Read the Story</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
