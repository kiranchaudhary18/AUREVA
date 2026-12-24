import { useEffect, useState } from 'react'
import { Container } from '../components/common/Container'
import { RelatedPolicyLinks } from '../components/terms-of-service/RelatedPolicyLinks'
import { TermsContent } from '../components/terms-of-service/TermsContent'
import { TermsHero } from '../components/terms-of-service/TermsHero'
import { TermsTableOfContents } from '../components/terms-of-service/TermsTableOfContents'
import { TERMS_TOC } from '../data/termsOfService'

export function TermsOfService() {
  const [activeId, setActiveId] = useState(TERMS_TOC[0].id)

  useEffect(() => {
    const sections = TERMS_TOC.map((item) =>
      document.getElementById(item.id),
    ).filter(Boolean)

    if (sections.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const handleNavigate = (id) => {
    setActiveId(id)
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="bg-cream text-charcoal">
      <TermsHero />

      <section className="py-16 sm:py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-3">
              <TermsTableOfContents
                activeId={activeId}
                onNavigate={handleNavigate}
              />
            </div>

            <div className="lg:col-span-9">
              <TermsContent />
            </div>
          </div>
        </Container>
      </section>

      <RelatedPolicyLinks />
    </div>
  )
}
