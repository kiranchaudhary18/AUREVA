import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { InteractiveFurnitureImage } from './InteractiveFurnitureImage'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const STORY_IMAGE_IDS = {
  'story-living': 'inspiration-living',
  'story-bedroom': 'inspiration-bedroom',
  'story-dining': 'inspiration-dining',
}

export function InspirationSection({ stories }) {
  return (
    <section className="bg-beige/45 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Interior Inspiration"
          title="Find Your Space."
          description="Quiet architectural compositions designed to inspire calm, tactile living."
          actionLabel="Read Journal"
          actionTo="/journal"
        />

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-14 lg:gap-8">
          {stories.map((story, index) => {
            const imageId = STORY_IMAGE_IDS[story.id]
            return (
              <motion.article
                key={story.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.72,
                  delay: index * 0.09,
                  ease: EDITORIAL_EASE,
                }}
                className="group"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-beige">
                  <InteractiveFurnitureImage
                    imageId={imageId}
                    image={story.image}
                    alt={story.title}
                    lazy
                    cardMode="compact"
                  />
                </div>

                <Link to={story.to} className="block pt-5">
                  <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                    {story.eyebrow}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.65rem] font-normal leading-snug text-charcoal transition-colors duration-300 group-hover:text-deep-walnut sm:text-[1.85rem]">
                    {story.title}
                  </h3>
                  <span className="mt-3 inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80 transition-colors group-hover:text-deep-walnut">
                    <span>Explore Space</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </span>
                </Link>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
