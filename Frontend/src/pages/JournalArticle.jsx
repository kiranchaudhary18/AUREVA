import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpen, Check, Clock, Link2, Share2 } from 'lucide-react'
import { Container } from '../components/common/Container'
import { ArticleContent } from '../components/journal/ArticleContent'
import { JournalNewsletter } from '../components/journal/JournalNewsletter'
import { RelatedArticles } from '../components/journal/RelatedArticles'
import { RelatedProducts } from '../components/journal/RelatedProducts'
import {
  getArticleBySlug,
  getRelatedArticles,
} from '../data/journalArticles'
import { useStore } from '../hooks/useStore'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function JournalArticle() {
  const { slug } = useParams()
  const { showToast } = useStore()
  const [copied, setCopied] = useState(false)

  const article = useMemo(() => getArticleBySlug(slug), [slug])

  if (!article) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 sm:py-36">
        <Container className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-walnut/35 bg-beige/35 text-deep-walnut">
            <BookOpen className="h-6 w-6" strokeWidth={1.3} />
          </div>
          <p className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            The Aureva Journal
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
            Article Not Found
          </h1>
          <p className="mx-auto mt-4 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/72">
            The story you are looking for could not be found. Browse our journal
            archive to discover thoughtful interiors and design ideas.
          </p>
          <div className="mt-9">
            <Link
              to="/journal"
              className="inline-flex items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to Journal</span>
            </Link>
          </div>
        </Container>
      </section>
    )
  }

  const related = getRelatedArticles(article.slug, article.category, 3)

  const copyCurrentUrl = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = url
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    showToast('Article link copied')
    window.setTimeout(() => setCopied(false), 2400)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href,
        })
        return
      } catch {
        // User cancelled or share failed — ignore quietly
        return
      }
    }
    await copyCurrentUrl()
  }

  return (
    <div className="bg-cream">
      {/* Top Back Navigation */}
      <div className="border-b border-charcoal/10 bg-cream">
        <Container className="py-4">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/70 transition-colors hover:text-deep-walnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Journal</span>
          </Link>
        </Container>
      </div>

      {/* Article Header */}
      <article>
        <header className="py-14 sm:py-20">
          <Container className="mx-auto max-w-4xl text-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-walnut"
            >
              {article.category}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EDITORIAL_EASE }}
              className="mt-4 font-serif text-[2.45rem] font-normal leading-[1.08] tracking-[-0.01em] text-charcoal sm:text-[3.4rem] lg:text-[4rem]"
            >
              {article.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.18, ease: EDITORIAL_EASE }}
              className="mx-auto mt-5 max-w-2xl font-sans text-[15px] leading-[1.8] text-charcoal/74 sm:text-[16px]"
            >
              {article.excerpt}
            </motion.p>

            <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-4 border-y border-charcoal/12 py-4 font-sans text-[12px] text-charcoal/65">
              <span className="font-medium text-charcoal">{article.author}</span>
              <span className="text-charcoal/30">&bull;</span>
              <span>{article.publishedAt}</span>
              <span className="text-charcoal/30">&bull;</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-walnut" strokeWidth={1.45} />
                <span>{article.readingTime}</span>
              </span>
            </div>
          </Container>
        </header>

        {/* Article Hero Image */}
        <Container className="mb-14 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
            className="mx-auto max-w-5xl aspect-[16/9] overflow-hidden bg-beige"
          >
            <img
              src={article.coverImage}
              alt={article.coverAlt || article.title}
              className="h-full w-full object-cover"
            />
          </motion.div>
        </Container>

        {/* Article Body Content */}
        <Container className="pb-16 sm:pb-20">
          <ArticleContent content={article.content} />

          {/* Article Footer Actions */}
          <div className="mx-auto mt-14 flex max-w-[740px] flex-wrap items-center justify-between gap-4 border-t border-charcoal/12 pt-8">
            <Link
              to="/journal"
              className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to Journal</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
              >
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.45} />
                <span>Share Article</span>
              </button>

              <button
                type="button"
                onClick={copyCurrentUrl}
                className="inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-deep-walnut hover:text-deep-walnut"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-deep-walnut" strokeWidth={1.8} />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" strokeWidth={1.45} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </Container>
      </article>

      {/* Secondary Related Products */}
      <RelatedProducts productIds={article.relatedProductIds} />

      {/* Related Articles */}
      <RelatedArticles articles={related} />

      {/* Newsletter */}
      <JournalNewsletter />
    </div>
  )
}
