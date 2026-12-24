import { motion } from 'framer-motion'

export function ArticleContent({ content }) {
  if (!content) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[740px]"
    >
      {/* Introductory Paragraphs */}
      <div className="space-y-6 font-serif text-[1.35rem] leading-[1.68] text-charcoal sm:text-[1.48rem]">
        {content.intro?.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {/* Article Body Sections */}
      <div className="mt-12 space-y-12">
        {content.sections?.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-[1.95rem] font-normal leading-tight text-charcoal sm:text-[2.25rem]">
              {section.heading}
            </h2>

            <div className="mt-5 space-y-4 font-sans text-[15.5px] leading-[1.88] text-charcoal/80">
              {section.paragraphs?.map((para, pIdx) => (
                <p key={pIdx}>{para}</p>
              ))}
            </div>

            {section.bullets?.length > 0 && (
              <ul className="mt-6 space-y-3 border-l-2 border-walnut/45 pl-5 font-sans text-[14.5px] leading-[1.78] text-charcoal/78">
                {section.bullets.map((bullet, bIdx) => (
                  <li key={bIdx}>{bullet}</li>
                ))}
              </ul>
            )}

            {section.image && (
              <figure className="mt-8">
                <div className="aspect-[16/10] overflow-hidden bg-beige">
                  <img
                    src={section.image}
                    alt={section.imageAlt || section.heading}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                {section.imageCaption && (
                  <figcaption className="mt-3 font-sans text-[12px] italic text-charcoal/60">
                    {section.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </section>
        ))}
      </div>
    </motion.div>
  )
}
