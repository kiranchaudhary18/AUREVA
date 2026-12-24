import { useMemo, useState } from 'react'
import { Container } from '../components/common/Container'
import { FAQAccordion } from '../components/faqs/FAQAccordion'
import { FAQCategoryTabs } from '../components/faqs/FAQCategoryTabs'
import { FAQsCTA } from '../components/faqs/FAQsCTA'
import { FAQsHero } from '../components/faqs/FAQsHero'
import { PopularQuestions } from '../components/faqs/PopularQuestions'
import { RelatedHelpPages } from '../components/faqs/RelatedHelpPages'
import { FAQ_ITEMS, POPULAR_FAQ_IDS } from '../data/faqs'

export function FAQs() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [openId, setOpenId] = useState(FAQ_ITEMS[0]?.id || null)

  const popularItems = useMemo(
    () =>
      POPULAR_FAQ_IDS.map((id) =>
        FAQ_ITEMS.find((item) => item.id === id),
      ).filter(Boolean),
    [],
  )

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory
      if (!matchesCategory) return false
      if (!query) return true
      return (
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query)
      )
    })
  }, [activeCategory, searchQuery])

  const hasActiveFilters =
    activeCategory !== 'all' || searchQuery.trim().length > 0

  const handleToggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  const handleSelectCategory = (categoryId) => {
    setActiveCategory(categoryId)
    setOpenId(null)
  }

  const handleClearFilters = () => {
    setActiveCategory('all')
    setSearchQuery('')
  }

  const handleSelectPopular = (faqId) => {
    setActiveCategory('all')
    setSearchQuery('')
    setOpenId(faqId)

    // Scroll after state reset lets the target FAQ element render inside the list
    requestAnimationFrame(() => {
      const el = document.getElementById(`faq-${faqId}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    })
  }

  return (
    <div className="bg-cream text-charcoal">
      <FAQsHero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
      />

      <PopularQuestions
        items={popularItems}
        onSelectQuestion={handleSelectPopular}
      />

      <section id="faq-list" className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-28">
        <Container>
          <div className="mx-auto max-w-4xl">
            <FAQCategoryTabs
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              resultCount={filteredItems.length}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />

            <FAQAccordion
              items={filteredItems}
              openId={openId}
              onToggle={handleToggle}
              onClearFilters={handleClearFilters}
              showCategoryBadge={activeCategory === 'all'}
            />
          </div>
        </Container>
      </section>

      <RelatedHelpPages />
      <FAQsCTA />
    </div>
  )
}
