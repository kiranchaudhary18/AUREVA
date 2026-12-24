import { Container } from '../components/common/Container'
import { ContactFAQ } from '../components/contact/ContactFAQ'
import { ContactForm } from '../components/contact/ContactForm'
import { ContactHero } from '../components/contact/ContactHero'
import { ContactInfo } from '../components/contact/ContactInfo'
import { DesignConsultationBanner } from '../components/contact/DesignConsultationBanner'
import { Newsletter } from '../components/home/Newsletter'

export function Contact() {
  return (
    <div className="bg-cream">
      <ContactHero />

      {/* Two-Column Contact Information & Form */}
      <section className="py-20 sm:py-24 lg:py-28">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            <div className="lg:col-span-5 xl:col-span-4">
              <ContactInfo />
            </div>

            <div className="lg:col-span-7 xl:col-span-8">
              <ContactForm />
            </div>
          </div>
        </Container>
      </section>

      <ContactFAQ />

      <DesignConsultationBanner />

      <Newsletter
        eyebrow="The Aureva Journal"
        title="Stay Inspired."
        description="Get design inspiration and discover the latest additions to AUREVA."
      />
    </div>
  )
}
