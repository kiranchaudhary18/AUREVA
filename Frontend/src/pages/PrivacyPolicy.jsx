import { useEffect, useState } from 'react'
import { Container } from '../components/common/Container'
import { PrivacyContent } from '../components/privacy-policy/PrivacyContent'
import { PrivacyHero } from '../components/privacy-policy/PrivacyHero'
import { PrivacyTableOfContents } from '../components/privacy-policy/PrivacyTableOfContents'
import { PRIVACY_TOC } from '../data/privacyPolicy'

export function PrivacyPolicy() {
  const [activeId, setActiveId] = useState(PRIVACY_TOC[0].id)

  useEffect(() => {
    const sections = PRIVACY_TOC.map((item) =>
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
      <PrivacyHero />

      <section className="py-16 sm:py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-3">
              <PrivacyTableOfContents
                activeId={activeId}
                onNavigate={handleNavigate}
              />
            </div>

            <div className="lg:col-span-9">
              <PrivacyContent />
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}
