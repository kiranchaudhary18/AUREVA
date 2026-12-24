import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ArticleCard({ article, index = 0 }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.6,
        delay: (index % 3) * 0.06,
        ease: EDITORIAL_EASE,
      }}
      className="group flex h-full flex-col"
    >
      <Link
        to={`/journal/${article.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden bg-beige"
      >
        <img
          src={article.coverImage}
          alt={article.coverAlt || article.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex flex-wrap items-center gap-2 font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
          <span>{article.category}</span>
          <span className="text-charcoal/30">&bull;</span>
          <span className="text-charcoal/55">{article.readingTime}</span>
        </div>

        <h3 className="mt-2.5 font-serif text-[1.6rem] font-normal leading-snug text-charcoal transition-colors duration-300 group-hover:text-deep-walnut">
          <Link to={`/journal/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="mt-3 font-sans text-[13.5px] leading-[1.76] text-charcoal/72">
          {article.excerpt}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-4 border-t border-charcoal/10 pt-4 font-sans text-[11.5px]">
            <span className="text-charcoal/55">{article.publishedAt}</span>
            <Link
              to={`/journal/${article.slug}`}
              className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.16em] text-charcoal transition-colors group-hover:text-deep-walnut"
            >
              <span>Read</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
