import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Info } from 'lucide-react'
import {
  COLLECTION_GROUPS,
  COOKIE_CATEGORIES,
  PRIVACY_META,
  PRIVACY_RIGHTS_LIST,
  SHARING_CATEGORIES,
  USE_OF_INFORMATION_ITEMS,
} from '../../data/privacyPolicy'
import { AnimatedSection } from '../common/AnimatedSection'

function PolicySectionHeading({ id, number, title }) {
  return (
    <div id={id} className="scroll-mt-28">
      <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
        Section {number}
      </p>
      <h2 className="mt-2 font-serif text-[1.95rem] font-normal leading-[1.16] tracking-[-0.01em] text-charcoal sm:text-[2.3rem]">
        {title}
      </h2>
    </div>
  )
}

function ReviewNotice({ children }) {
  return (
    <div className="mt-6 flex items-start gap-3 border border-walnut/30 bg-beige/35 px-5 py-4">
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-deep-walnut"
        strokeWidth={1.5}
      />
      <p className="font-sans text-[13px] leading-[1.75] text-charcoal/78">
        {children}
      </p>
    </div>
  )
}

export function PrivacyContent() {
  return (
    <article className="max-w-3xl space-y-16">
      {/* Portfolio / pre-production notice */}
      {!PRIVACY_META.isProductionApproved && (
        <AnimatedSection>
          <div className="border-l-2 border-walnut bg-beige/40 px-6 py-5">
            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-deep-walnut">
              Draft / Frontend Preview Notice
            </p>
            <p className="mt-2 font-sans text-[13.5px] leading-[1.78] text-charcoal/78">
              AUREVA is currently a frontend-only portfolio storefront with no
              connected backend server, database, mail service, analytics tool,
              or live payment gateway. This policy accurately describes current
              browser-side behavior and outlines areas that require business and
              legal review before any production launch. It is not legally
              certified or guaranteed compliant.
            </p>
          </div>
        </AnimatedSection>
      )}

      {/* 1. Introduction */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="introduction"
          number="01"
          title="About This Privacy Policy"
        />
        <div className="mt-5 space-y-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          <p>
            This Privacy Policy describes how AUREVA – Furniture &amp; Living
            handles personal information when visitors and customers browse the
            website or interact with its features.
          </p>
          <p>
            It explains what information may be entered or stored, how that
            information is used, whether it may be shared, how browser-side
            storage and security are approached, and what choices may be
            available to you. Please review this policy carefully whenever you
            use the website.
          </p>
        </div>
      </AnimatedSection>

      {/* 2. Information We Collect */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="information-we-collect"
          number="02"
          title="Information We Collect"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          The information requested or stored depends on the features you choose
          to use. Based on the current frontend implementation:
        </p>

        <div className="mt-8 space-y-8">
          {COLLECTION_GROUPS.map((group) => (
            <div
              key={group.id}
              className="border-t border-charcoal/10 pt-6 first:border-t-0 first:pt-0"
            >
              <h3 className="font-serif text-[1.45rem] font-normal text-charcoal">
                <span className="mr-2 text-walnut">{group.label}.</span>
                {group.title}
              </h3>
              <p className="mt-2 font-sans text-[14.5px] leading-[1.78] text-charcoal/74">
                {group.intro}
              </p>
              <ul className="mt-3.5 space-y-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 font-sans text-[14px] leading-[1.75] text-charcoal/76"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {group.note && <ReviewNotice>{group.note}</ReviewNotice>}
            </div>
          ))}
        </div>
      </AnimatedSection>

      {/* 3. How We Use Information */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="how-we-use-information"
          number="03"
          title="How We Use Your Information"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Information entered in the current frontend preview is used strictly
          to support implemented storefront functionality:
        </p>
        <ul className="mt-5 space-y-2.5">
          {USE_OF_INFORMATION_ITEMS.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 font-sans text-[14.5px] leading-[1.78] text-charcoal/76"
            >
              <span
                aria-hidden="true"
                className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <ReviewNotice>
          Marketing email campaigns, automated profiling, and behavioral
          analytics are not currently implemented in this project.
        </ReviewNotice>
      </AnimatedSection>

      {/* 4. Cookies & Similar Technologies */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="cookies-technologies"
          number="04"
          title="Cookies & Website Technologies"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Cookies are small text files stored by a browser to remember
          information between visits. Modern web applications also use browser
          storage technologies such as <code>localStorage</code> and{' '}
          <code>sessionStorage</code> for similar client-side purposes.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {COOKIE_CATEGORIES.map((item) => (
            <div
              key={item.id}
              className="border border-charcoal/12 bg-cream/70 p-6"
            >
              <p className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
                {item.status}
              </p>
              <h3 className="mt-2 font-serif text-[1.35rem] font-normal leading-snug text-charcoal">
                {item.title}
              </h3>
              <p className="mt-2 font-sans text-[13.5px] leading-[1.75] text-charcoal/74">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <ReviewNotice>
          Cookie and tracking disclosures must be reviewed and finalized before
          production launch if hosting, analytics, or advertising integrations
          are later introduced. No fake cookie consent banner is displayed while
          tracking cookies remain inactive.
        </ReviewNotice>
      </AnimatedSection>

      {/* 5. Sharing of Information */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="sharing-information"
          number="05"
          title="When Information May Be Shared"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Because this preview operates locally in the browser without a
          connected backend, customer form data is not transmitted to external
          service providers by application code. In a live production setup,
          information would only be shared for legitimate, relevant purposes
          with categories such as:
        </p>

        <dl className="mt-6 divide-y divide-charcoal/10 border-y border-charcoal/10">
          {SHARING_CATEGORIES.map((entry) => (
            <div key={entry.title} className="py-4">
              <dt className="font-serif text-[1.3rem] font-normal text-charcoal">
                {entry.title}
              </dt>
              <dd className="mt-1 font-sans text-[14px] leading-[1.76] text-charcoal/72">
                {entry.detail}
              </dd>
            </div>
          ))}
        </dl>
      </AnimatedSection>

      {/* 6. Data Security */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="data-security"
          number="06"
          title="How We Protect Your Information"
        />
        <div className="mt-5 space-y-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          <p>
            Reasonable measures should be used to help protect personal
            information against unauthorized access, misuse, or accidental loss.
            In this frontend demo, demo passwords are transformed using salted
            SHA-256 hashes rather than saved as plaintext in{' '}
            <code>localStorage</code>.
          </p>
          <p>
            Please note that no internet-based or browser-based system can be
            guaranteed completely secure. This demo authentication mechanism is
            intended strictly for frontend preview purposes and is not a
            substitute for server-side production security infrastructure.
          </p>
        </div>
      </AnimatedSection>

      {/* 7. Data Retention */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="data-retention"
          number="07"
          title="How Long Information Is Retained"
        />
        <div className="mt-5 space-y-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          <p>
            In a live environment, retention periods depend on the purpose for
            which information is collected and applicable legal or operational
            requirements. No fixed server retention periods are established for
            this storefront preview.
          </p>
          <p>
            Currently, data saved by the frontend resides inside your own
            browser storage (<code>localStorage</code> or{' '}
            <code>sessionStorage</code>) until removed via app controls (such as
            signing out or removing cart/address items) or cleared directly
            through your browser settings.
          </p>
        </div>
        <ReviewNotice>
          Formal data retention schedules must be defined and reviewed by the
          business owner and legal counsel prior to production launch.
        </ReviewNotice>
      </AnimatedSection>

      {/* 8. Privacy Rights */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="privacy-rights"
          number="08"
          title="Your Choices & Privacy Rights"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Depending on your location and applicable laws, you may have rights
          relating to personal information—including possible requests such as:
        </p>
        <ul className="mt-5 space-y-2.5">
          {PRIVACY_RIGHTS_LIST.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 font-sans text-[14.5px] leading-[1.78] text-charcoal/76"
            >
              <span
                aria-hidden="true"
                className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 font-sans text-[14.5px] leading-[1.8] text-charcoal/74">
          Because no backend request system is active, specific response times
          and automated approvals are not guaranteed. To ask questions about
          data handling, please reach out through our{' '}
          <Link
            to="/contact"
            className="text-deep-walnut underline decoration-walnut/50 underline-offset-4 transition-colors hover:text-charcoal"
          >
            Contact page
          </Link>
          . You can also manage or clear browser-stored demo data directly via
          your browser settings at any time.
        </p>
      </AnimatedSection>

      {/* 9. Children's Privacy */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="childrens-privacy"
          number="09"
          title="Children's Privacy"
        />
        <p className="mt-5 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          This website is intended for general furniture shopping and interior
          inspiration and is not specifically designed to collect personal
          information from children. Specific age-related rules and handling
          procedures should be reviewed in line with applicable laws before any
          production deployment.
        </p>
      </AnimatedSection>

      {/* 10. Third-Party Links */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="third-party-links"
          number="10"
          title="External Websites"
        />
        <p className="mt-5 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          AUREVA includes outbound links to external websites or social
          platforms (such as Instagram, Pinterest, Facebook, and LinkedIn).
          External websites operate independently and maintain their own privacy
          policies. Please review those policies when visiting third-party
          sites, as AUREVA does not control their content or data practices.
        </p>
      </AnimatedSection>

      {/* 11. Policy Updates */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <PolicySectionHeading
          id="policy-updates"
          number="11"
          title="Updates to Our Privacy Policy"
        />
        <p className="mt-5 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          This Privacy Policy may be updated from time to time as website
          functionality, business practices, or legal requirements evolve. When
          changes are approved, the updated date will be reflected here.
        </p>
        <p className="mt-4 font-sans text-[14px] text-charcoal/70">
          <span className="font-medium text-charcoal">Last Updated:</span>{' '}
          {PRIVACY_META.lastUpdated || PRIVACY_META.lastUpdatedDisplay}
        </p>
      </AnimatedSection>

      {/* 12. Contact Information */}
      <AnimatedSection>
        <PolicySectionHeading
          id="contact-information"
          number="12"
          title="Questions About Your Privacy?"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          If you have questions or concerns about this Privacy Policy or how
          your information is handled, please reach out to our team. Verified
          legal entity details, official email, phone, and registered office
          address are not yet finalized in this portfolio preview.
        </p>

        <div className="mt-8">
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="inline-block">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 border border-charcoal bg-charcoal px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:border-deep-walnut hover:bg-deep-walnut"
            >
              <span>Contact AUREVA</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </motion.div>
        </div>
      </AnimatedSection>
    </article>
  )
}
