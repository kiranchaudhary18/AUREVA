import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Info } from 'lucide-react'
import {
  AVAILABILITY_POINTS,
  CUSTOMER_ACCOUNT_POINTS,
  INTELLECTUAL_PROPERTY_ELEMENTS,
  ORDER_PROCESS_POINTS,
  PRICING_PAYMENT_POINTS,
  PRODUCT_DESCRIPTION_POINTS,
  TERMS_META,
  WEBSITE_USAGE_RULES,
} from '../../data/termsOfService'
import { AnimatedSection } from '../common/AnimatedSection'

function SectionTitle({ id, number, title }) {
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

function BulletList({ items }) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((item) => (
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

function InlinePolicyLink({ to, children }) {
  return (
    <Link
      to={to}
      className="text-deep-walnut underline decoration-walnut/50 underline-offset-4 transition-colors hover:text-charcoal"
    >
      {children}
    </Link>
  )
}

export function TermsContent() {
  return (
    <article className="max-w-3xl space-y-16">
      {!TERMS_META.isProductionApproved && (
        <AnimatedSection>
          <div className="border-l-2 border-walnut bg-beige/40 px-6 py-5">
            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-deep-walnut">
              Draft / Frontend Preview Notice
            </p>
            <p className="mt-2 font-sans text-[13.5px] leading-[1.78] text-charcoal/78">
              AUREVA is currently a frontend-only portfolio storefront. No real
              orders, payments, tax calculations, or backend account services are
              connected. This draft is not legally certified or guaranteed
              compliant—qualified legal review and business-owner confirmation
              are recommended before using these terms on a production store.
            </p>
          </div>
        </AnimatedSection>
      )}

      {/* 1. Introduction */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="introduction"
          number="01"
          title="Welcome to AUREVA"
        />
        <div className="mt-5 space-y-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          <p>
            These Terms of Service describe the general conditions under which
            visitors and customers may access and use the AUREVA – Furniture
            &amp; Living website. By browsing or interacting with this site, you
            should review and understand the terms that apply.
          </p>
          <p>
            Customers are responsible for providing accurate information when
            using website forms or stepping through checkout. These terms should
            be read together with our{' '}
            <InlinePolicyLink to="/privacy-policy">
              Privacy Policy
            </InlinePolicyLink>
            ,{' '}
            <InlinePolicyLink to="/shipping-delivery">
              Shipping &amp; Delivery
            </InlinePolicyLink>
            ,{' '}
            <InlinePolicyLink to="/return-exchange">
              Return &amp; Exchange
            </InlinePolicyLink>
            , and{' '}
            <InlinePolicyLink to="/warranty">Warranty</InlinePolicyLink> pages.
          </p>
        </div>
      </AnimatedSection>

      {/* 2. Website Usage */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="website-usage"
          number="02"
          title="Using Our Website"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          When accessing AUREVA, visitors and customers are expected to use the
          website responsibly:
        </p>
        <BulletList items={WEBSITE_USAGE_RULES} />
      </AnimatedSection>

      {/* 3. Products and Descriptions */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="products-descriptions"
          number="03"
          title="Our Products"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          We aim to make browsing furniture thoughtful and transparent, subject
          to the following considerations:
        </p>
        <BulletList items={PRODUCT_DESCRIPTION_POINTS} />
      </AnimatedSection>

      {/* 4. Pricing and Payments */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="pricing-payments"
          number="04"
          title="Pricing & Payments"
        />
        <BulletList items={PRICING_PAYMENT_POINTS} />
        <ReviewNotice>
          No payment gateway (such as Razorpay or Stripe), tax/GST engine, or
          processing-fee structure is currently integrated. Final commercial
          pricing, tax rules, and live payment methods must be confirmed before
          production launch.
        </ReviewNotice>
      </AnimatedSection>

      {/* 5. Orders and Confirmation */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="orders-confirmation"
          number="05"
          title="Placing an Order"
        />
        <BulletList items={ORDER_PROCESS_POINTS} />
        <ReviewNotice>
          Any confirmation screen shown in this frontend demo represents a
          simulated preview stored in browser storage—not a verified purchase,
          invoice, or binding fulfillment commitment.
        </ReviewNotice>
      </AnimatedSection>

      {/* 6. Shipping and Delivery */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="shipping-delivery"
          number="06"
          title="Shipping & Delivery"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Delivery availability, indicative timeframes, and fee rules are
          governed by our Shipping &amp; Delivery information. Customers should
          review delivery estimates and charges before checkout, ensure address
          details are accurate, and note that services may vary depending on
          the destination and product.
        </p>
        <div className="mt-5">
          <InlinePolicyLink to="/shipping-delivery">
            View Shipping &amp; Delivery →
          </InlinePolicyLink>
        </div>
      </AnimatedSection>

      {/* 7. Returns, Exchanges and Refunds */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="returns-exchanges"
          number="07"
          title="Returns & Exchanges"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Return, exchange, and refund requests are subject to the applicable
          Return &amp; Exchange policy. Customers should review that information
          prior to ordering. Requests may require order and product
          verification, refund arrangements depend on approved requests and
          applicable terms, and customers should contact support whenever
          clarification is needed.
        </p>
        <div className="mt-5">
          <InlinePolicyLink to="/return-exchange">
            View Return &amp; Exchange →
          </InlinePolicyLink>
        </div>
      </AnimatedSection>

      {/* 8. Warranty */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle id="warranty" number="08" title="Product Warranty" />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Warranty coverage, duration, eligibility conditions, and exclusions
          vary by product and depend on the applicable product warranty
          documentation and confirmed terms. Please review product-specific
          information or our Warranty page rather than assuming uniform coverage
          across every item.
        </p>
        <div className="mt-5">
          <InlinePolicyLink to="/warranty">
            View Warranty Information →
          </InlinePolicyLink>
        </div>
      </AnimatedSection>

      {/* 9. Customer Accounts */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="customer-accounts"
          number="09"
          title="Customer Accounts"
        />
        <BulletList items={CUSTOMER_ACCOUNT_POINTS} />
      </AnimatedSection>

      {/* 10. Intellectual Property */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="intellectual-property"
          number="10"
          title="Intellectual Property & Website Content"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.82] text-charcoal/76">
          Materials displayed on this website may include:
        </p>
        <BulletList items={INTELLECTUAL_PROPERTY_ELEMENTS} />
        <p className="mt-5 font-sans text-[14.5px] leading-[1.82] text-charcoal/74">
          These elements may be protected under applicable intellectual property
          laws and should not be reproduced, modified, or used commercially
          without appropriate permission. Third-party assets or photographs
          remain the property of their respective owners and licensors.
        </p>
      </AnimatedSection>

      {/* 11. Third-Party Services */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="third-party-services"
          number="11"
          title="External Services"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          This website may link to external websites or platforms (for example,
          social channels linked in the footer) and loads web typography from
          Google Fonts. External services operate independently and maintain
          their own terms and privacy policies, which you should review when
          visiting or interacting with them.
        </p>
      </AnimatedSection>

      {/* 12. Website Availability */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="website-availability"
          number="12"
          title="Website Availability"
        />
        <BulletList items={AVAILABILITY_POINTS} />
      </AnimatedSection>

      {/* 13. Limitation of Liability */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="limitation-liability"
          number="13"
          title="Limitations and Responsibilities"
        />
        <div className="mt-5 space-y-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          <p>
            Use of this website and any future purchases may be subject to
            reasonable limitations and applicable consumer-protection laws.
            Nothing in these draft terms is intended to waive mandatory rights
            that customers hold under applicable law.
          </p>
          <p>
            Because this storefront currently serves as a frontend portfolio
            preview with simulated checkout and local storage, features are
            provided for demonstration and browsing purposes.
          </p>
        </div>
        <ReviewNotice>
          Required for legal review: Formal limitation-of-liability and
          indemnity wording must be drafted or reviewed by qualified legal
          counsel before production launch.
        </ReviewNotice>
      </AnimatedSection>

      {/* 14. Governing Law */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle id="governing-law" number="14" title="Applicable Law" />
        <p className="mt-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          Governing law, registered business entity details, and dispute
          resolution jurisdiction will be defined prior to operating this
          website as a live commercial storefront.
        </p>

        <dl className="mt-6 divide-y divide-charcoal/10 border border-charcoal/12 bg-beige/28">
          <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-baseline sm:justify-between">
            <dt className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
              Legal Entity
            </dt>
            <dd className="font-sans text-[13.5px] text-charcoal/76">
              {TERMS_META.legalEntityName ||
                'Placeholder — pending business confirmation'}
            </dd>
          </div>
          <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-baseline sm:justify-between">
            <dt className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
              Governing Law
            </dt>
            <dd className="font-sans text-[13.5px] text-charcoal/76">
              {TERMS_META.governingLawJurisdiction ||
                'Placeholder — pending legal review'}
            </dd>
          </div>
          <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-baseline sm:justify-between">
            <dt className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
              Dispute Venue
            </dt>
            <dd className="font-sans text-[13.5px] text-charcoal/76">
              {TERMS_META.disputeResolutionVenue ||
                'Placeholder — pending legal review'}
            </dd>
          </div>
        </dl>
      </AnimatedSection>

      {/* 15. Changes to Terms */}
      <AnimatedSection className="border-b border-charcoal/12 pb-14">
        <SectionTitle
          id="changes-to-terms"
          number="15"
          title="Updates to Our Terms"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          These Terms of Service may be updated when website functionality,
          business practices, or applicable legal requirements change. Approved
          revisions will be reflected in the updated date below.
        </p>
        <p className="mt-4 font-sans text-[14px] text-charcoal/70">
          <span className="font-medium text-charcoal">Last Updated:</span>{' '}
          {TERMS_META.lastUpdated || TERMS_META.lastUpdatedDisplay}
        </p>
      </AnimatedSection>

      {/* 16. Contact Information */}
      <AnimatedSection>
        <SectionTitle
          id="contact-information"
          number="16"
          title="Questions About These Terms?"
        />
        <p className="mt-4 font-sans text-[15px] leading-[1.85] text-charcoal/76">
          If you need clarification about these Terms of Service, our team is
          available to help. Please note that contact details displayed on the
          Contact page are currently sample placeholders for this portfolio
          preview.
        </p>

        <div className="mt-8">
          <motion.div
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="inline-block"
          >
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
