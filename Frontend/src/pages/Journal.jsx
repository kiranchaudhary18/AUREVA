import { useMemo, useState } from 'react'
import { FeaturedArticle } from '../components/journal/FeaturedArticle'
import { JournalCategories } from '../components/journal/JournalCategories'
import { JournalHero } from '../components/journal/JournalHero'
import { JournalNewsletter } from '../components/journal/JournalNewsletter'
import { LatestStories } from '../components/journal/LatestStories'
import { PopularTopics } from '../components/journal/PopularTopics'
import {
  getFeaturedArticle,
  JOURNAL_ARTICLES,
  JOURNAL_CATEGORIES,
} from '../data/journalArticles'

export function Journal() {
  const [activeCategory, setActiveCategory] = useState('All Stories')
  const featuredArticle = useMemo(() => getFeaturedArticle(), [])

  const categoryCounts = useMemo(() => {
    const counts = { 'All Stories': JOURNAL_ARTICLES.length }
    JOURNAL_CATEGORIES.forEach((cat) => {
      if (cat === 'All Stories') return
      counts[cat] = JOURNAL_ARTICLES.filter((a) => a.category === cat).length
    })
    return counts
  }, [])

  const visibleArticles = useMemo(() => {
    if (activeCategory === 'All Stories') return JOURNAL_ARTICLES
    return JOURNAL_ARTICLES.filter((article) => article.category === activeCategory)
  }, [activeCategory])

  const handleExploreScroll = () => {
    document
      .getElementById('featured-story')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSelectTopicCategory = (category) => {
    setActiveCategory(category)
    document
      .getElementById('latest-stories')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="bg-cream">
      <JournalHero onExploreClick={handleExploreScroll} />

      <FeaturedArticle article={featuredArticle} />

      <JournalCategories
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        counts={categoryCounts}
        totalVisible={visibleArticles.length}
      />

      <LatestStories
        articles={visibleArticles}
        activeCategory={activeCategory}
        onResetCategory={() => setActiveCategory('All Stories')}
      />

      <PopularTopics onSelectCategory={handleSelectTopicCategory} />

      <JournalNewsletter />
    </div>
  )
}
