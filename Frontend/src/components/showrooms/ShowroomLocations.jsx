import { motion } from 'framer-motion'
import { ArrowDown, Clock, ExternalLink, MapPin, Phone } from 'lucide-react'
import { SHOWROOM_LOCATIONS } from '../../data/showrooms'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

export function ShowroomLocations({ onNotifyClick }) {
  const hasLocations = SHOWROOM_LOCATIONS.length > 0

  return (
    <section className="border-y border-charcoal/10 bg-beige/35 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Locations"
          title="Find an AUREVA Showroom"
          description="Discover a place to explore furniture and design inspiration."
          align="center"
        />

        {hasLocations ? (
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16">
            {SHOWROOM_LOCATIONS.map((loc, idx) => (
              <motion.article
                key={loc.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="flex h-full flex-col border border-charcoal/12 bg-cream"
              >
                {loc.image && (
                  <div className="aspect-[16/10] overflow-hidden bg-beige">
                    <img
                      src={loc.image}
                      alt={loc.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-7">
                  {loc.city && (
                    <p className="font-sans text-[10.5px] uppercase tracking-[0.22em] text-walnut">
                      {loc.city}
                    </p>
                  )}
                  <h3 className="mt-2 font-serif text-[1.75rem] font-normal text-charcoal">
                    {loc.name}
                  </h3>

                  {loc.address && (
                    <p className="mt-3 flex items-start gap-2.5 font-sans text-[13.5px] text-charcoal/76">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-walnut" strokeWidth={1.4} />
                      <span>{loc.address}</span>
                    </p>
                  )}
                  {loc.hours && (
                    <p className="mt-2 flex items-start gap-2.5 font-sans text-[13.5px] text-charcoal/76">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-walnut" strokeWidth={1.4} />
                      <span>{loc.hours}</span>
                    </p>
                  )}
                  {loc.phone && (
                    <p className="mt-2 flex items-start gap-2.5 font-sans text-[13.5px] text-charcoal/76">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-walnut" strokeWidth={1.4} />
                      <a href={`tel:${loc.phone}`} className="hover:text-deep-walnut">
                        {loc.phone}
                      </a>
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    {loc.mapUrl && (
                      <a
                        href={loc.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
                      >
                        <span>View on Map</span>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </a>
                    )}
                    {loc.address && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-charcoal px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
                      >
                        <span>Get Directions</span>
                      </a>
                    )}
                    {loc.phone && (
                      <a
                        href={`tel:${loc.phone}`}
                        className="inline-flex items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
                      >
                        <span>Contact Showroom</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-12 max-w-2xl border border-charcoal/12 bg-cream px-8 py-16 text-center sm:px-14"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-walnut/35 bg-beige/40 text-deep-walnut">
              <MapPin className="h-6 w-6" strokeWidth={1.25} />
            </div>

            <p className="mt-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
              Coming Soon
            </p>

            <h3 className="mt-3 font-serif text-[2.15rem] font-normal leading-tight text-charcoal sm:text-[2.65rem]">
              New Spaces Are on the Horizon.
            </h3>

            <p className="mx-auto mt-4 max-w-md font-sans text-[14.5px] leading-[1.8] text-charcoal/74">
              We are preparing new ways for you to experience AUREVA. Stay
              connected for future showroom announcements.
            </p>

            <button
              type="button"
              onClick={onNotifyClick}
              className="group mt-9 inline-flex cursor-pointer items-center gap-2.5 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
            >
              <span>Notify Me</span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.5}
              />
            </button>
          </motion.div>
        )}
      </Container>
    </section>
  )
}
