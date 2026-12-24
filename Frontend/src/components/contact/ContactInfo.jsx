import { motion } from 'framer-motion'
import { Clock, Mail, MapPin } from 'lucide-react'
import { CONTACT_CARDS } from '../../data/contactInfo'

const ICONS = {
  mail: Mail,
  mapPin: MapPin,
  clock: Clock,
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ContactInfo() {
  return (
    <div className="space-y-5">
      {CONTACT_CARDS.map((card, index) => {
        const Icon = ICONS[card.iconKey] || Mail
        return (
          <motion.article
            key={card.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.6,
              delay: index * 0.08,
              ease: EDITORIAL_EASE,
            }}
            className="border border-charcoal/12 bg-beige/30 p-7 transition-colors duration-300 hover:border-walnut/50"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.35} />
              </div>
              <h2 className="font-serif text-[1.6rem] font-normal text-charcoal">
                {card.title}
              </h2>
            </div>

            <p className="mt-4 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
              {card.description}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-charcoal/10 pt-4">
              {card.details.map((detail) => (
                <div key={detail.label} className="font-sans text-[13px]">
                  <dt className="text-[10.5px] uppercase tracking-[0.18em] text-walnut">
                    {detail.label}
                  </dt>
                  <dd className="mt-0.5 text-charcoal">
                    {detail.href ? (
                      <a
                        href={detail.href}
                        className="transition-colors hover:text-deep-walnut"
                      >
                        {detail.value}
                      </a>
                    ) : (
                      detail.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            {card.note && (
              <p className="mt-4 font-sans text-[11px] italic text-charcoal/55">
                {card.note}
              </p>
            )}
          </motion.article>
        )
      })}
    </div>
  )
}
