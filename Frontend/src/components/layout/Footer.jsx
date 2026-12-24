import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import {
  BRAND,
  FOOTER_COLUMNS,
  LEGAL_LINKS,
  SOCIAL_LINKS,
} from '../../data/navigation'
import { BrandLogo } from '../common/BrandLogo'
import { Container } from '../common/Container'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-charcoal/12 bg-beige text-charcoal">
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Introduction & Contact */}
          <div className="lg:col-span-4 lg:pr-10">
            <BrandLogo size="lg" showSubtitle />
            <p className="mt-6 max-w-sm font-sans text-[13.5px] leading-relaxed text-charcoal/78">
              {BRAND.description}
            </p>
            <p className="mt-5 font-serif text-lg italic text-deep-walnut">
              {BRAND.tagline}
            </p>
            <div className="mt-6 space-y-1.5 font-sans text-[12.5px] text-charcoal/78">
              <p>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="transition-colors hover:text-deep-walnut"
                >
                  {BRAND.email}
                </a>
              </p>
              <p>{BRAND.phone}</p>
              <p className="text-charcoal/65">{BRAND.address}</p>
            </div>
          </div>

          {/* Quick Links, Shop, and Support */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:gap-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
                  {column.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.to}`}>
                      <Link
                        to={link.to}
                        className="link-editorial font-sans text-[13px] text-charcoal/80 transition-colors hover:text-charcoal"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Social Media */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              Follow
            </h3>
            <ul className="mt-5 space-y-3">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1.5 font-sans text-[13px] text-charcoal/80 transition-colors hover:text-deep-walnut"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      strokeWidth={1.5}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {/* Bottom Legal Bar */}
      <div className="border-t border-charcoal/12">
        <Container className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <p className="font-sans text-[11.5px] tracking-[0.04em] text-charcoal/70">
            &copy; {currentYear} {BRAND.name} &mdash; {BRAND.subtitle}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-sans text-[11.5px] tracking-[0.04em] text-charcoal/70 transition-colors hover:text-deep-walnut"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  )
}
