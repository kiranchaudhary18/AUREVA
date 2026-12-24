import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import shopHeroImage from '../assets/images/shop-hero.jpg'
import { Container } from '../components/common/Container'
import { ProductSkeleton } from '../components/common/ProductSkeleton'
import { CategoryFilter } from '../components/shop/CategoryFilter'
import { FilterDrawer } from '../components/shop/FilterDrawer'
import { FilterSidebar } from '../components/shop/FilterSidebar'
import { Pagination } from '../components/shop/Pagination'
import { ProductGrid } from '../components/shop/ProductGrid'
import { ShopHero } from '../components/shop/ShopHero'
import { ShopToolbar } from '../components/shop/ShopToolbar'
import {
  FILTER_CATEGORIES,
  PRICE_BOUNDS,
  SHOP_PRODUCTS,
} from '../data/products'
import { fetchProducts } from '../services/productService'
import { normalizeProduct } from '../utils/apiAdapters'
import { formatINR } from '../utils/formatCurrency'

const DEFAULT_PRICE_RANGE = [PRICE_BOUNDS.min, PRICE_BOUNDS.max]
const VALID_CATEGORY_KEYS = new Set(
  FILTER_CATEGORIES.filter((c) => c.key !== 'all').map((c) => c.key),
)

export function Shop() {
  const { category: routeCategory } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const catalogRef = useRef(null)

  const initialCategory =
    routeCategory && VALID_CATEGORY_KEYS.has(routeCategory)
      ? [routeCategory]
      : []

  const [selectedCategories, setSelectedCategories] = useState(initialCategory)
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE)
  const [selectedMaterials, setSelectedMaterials] = useState([])
  const [selectedColors, setSelectedColors] = useState([])
  const [availability, setAvailability] = useState([])
  const [minRating, setMinRating] = useState(0)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [sortBy, setSortBy] = useState('featured')
  const [viewMode, setViewMode] = useState('grid')
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [perPage, setPerPage] = useState(8)
  const [apiCatalog, setApiCatalog] = useState(null)
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true)

  // Fetch full backend catalog once so filters/counts/search match live DB cleanly
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCatalog() {
      setIsLoadingCatalog(true)
      try {
        const res = await fetchProducts(
          { page: 1, limit: 50, sort: 'featured' },
          { signal: controller.signal },
        )
        if (!active) return
        const list = res?.data?.products
        if (Array.isArray(list) && list.length > 0) {
          setApiCatalog(list.map(normalizeProduct).filter(Boolean))
        } else {
          setApiCatalog(null)
        }
      } catch {
        if (active) setApiCatalog(null)
      } finally {
        if (active) setIsLoadingCatalog(false)
      }
    }

    loadCatalog()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const catalogProducts = apiCatalog || SHOP_PRODUCTS

  // Keep category synced when navigating between /collections/:category routes
  useEffect(() => {
    if (routeCategory && VALID_CATEGORY_KEYS.has(routeCategory)) {
      setSelectedCategories([routeCategory])
    } else if (!routeCategory) {
      setSelectedCategories([])
    }
    setCurrentPage(1)
  }, [routeCategory])

  // Sync search input when navigated from Navbar search (?q=...)
  useEffect(() => {
    const queryParam = searchParams.get('q')
    if (queryParam !== null) {
      setSearchQuery(queryParam)
      setCurrentPage(1)
    }
  }, [searchParams])

  const categoryCounts = useMemo(() => {
    const counts = { all: catalogProducts.length }
    for (const product of catalogProducts) {
      counts[product.categoryKey] = (counts[product.categoryKey] || 0) + 1
    }
    return counts
  }, [catalogProducts])

  const toggleItem = useCallback((setter, value) => {
    setter((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    )
    setCurrentPage(1)
  }, [])

  const handleSelectTopCategory = useCallback((key) => {
    if (key === 'all') {
      setSelectedCategories([])
    } else {
      setSelectedCategories([key])
    }
    setCurrentPage(1)
  }, [])

  const handleSearchChange = useCallback(
    (value) => {
      setSearchQuery(value)
      setCurrentPage(1)
      if (!value && searchParams.has('q')) {
        const nextParams = new URLSearchParams(searchParams)
        nextParams.delete('q')
        setSearchParams(nextParams, { replace: true })
      }
    },
    [searchParams, setSearchParams],
  )

  const handlePriceChange = useCallback((nextRange) => {
    setPriceRange(nextRange)
    setCurrentPage(1)
  }, [])

  const handleMinRatingChange = useCallback((rating) => {
    setMinRating(rating)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((nextSort) => {
    setSortBy(nextSort)
    setCurrentPage(1)
  }, [])

  const handlePerPageChange = useCallback((nextPerPage) => {
    setPerPage(nextPerPage)
    setCurrentPage(1)
  }, [])

  const handleClearAll = useCallback(() => {
    setSelectedCategories([])
    setPriceRange(DEFAULT_PRICE_RANGE)
    setSelectedMaterials([])
    setSelectedColors([])
    setAvailability([])
    setMinRating(0)
    setSearchQuery('')
    setSortBy('featured')
    setCurrentPage(1)
    if (searchParams.has('q')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('q')
      setSearchParams(nextParams, { replace: true })
    }
  }, [searchParams, setSearchParams])

  // Combined AND filtering across filter groups, OR within each group
  const filteredAndSortedProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = catalogProducts.filter((product) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.categoryKey)
      ) {
        return false
      }

      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false
      }

      if (
        selectedMaterials.length > 0 &&
        !selectedMaterials.includes(product.materialType)
      ) {
        return false
      }

      if (
        selectedColors.length > 0 &&
        !product.colors.some((color) => selectedColors.includes(color))
      ) {
        return false
      }

      if (availability.length > 0) {
        const productAvailability = product.inStock
          ? 'in-stock'
          : 'out-of-stock'
        if (!availability.includes(productAvailability)) {
          return false
        }
      }

      if (minRating > 0 && product.rating < minRating) {
        return false
      }

      if (query) {
        const haystack =
          `${product.name} ${product.category} ${product.material} ${product.materialType} ${product.colors.join(' ')}`.toLowerCase()
        if (!haystack.includes(query)) {
          return false
        }
      }

      return true
    })

    const sorted = [...filtered]
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        break
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        break
      case 'best-selling':
        sorted.sort((a, b) => b.salesCount - a.salesCount)
        break
      case 'featured':
      default:
        sorted.sort((a, b) => {
          if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1
          return b.salesCount - a.salesCount
        })
        break
    }

    return sorted
  }, [
    catalogProducts,
    selectedCategories,
    priceRange,
    selectedMaterials,
    selectedColors,
    availability,
    minRating,
    searchQuery,
    sortBy,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedProducts.length / perPage),
  )

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * perPage
    return filteredAndSortedProducts.slice(start, start + perPage)
  }, [filteredAndSortedProducts, currentPage, perPage])

  const handlePageChange = useCallback(
    (page) => {
      const clamped = Math.max(1, Math.min(page, totalPages))
      setCurrentPage(clamped)
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [totalPages],
  )

  const activeCategoryForStrip =
    selectedCategories.length === 1 ? selectedCategories[0] : selectedCategories.length === 0 ? 'all' : ''

  const activeCategoryLabel =
    selectedCategories.length === 1
      ? FILTER_CATEGORIES.find((c) => c.key === selectedCategories[0])?.label
      : null

  const isPriceFiltered =
    priceRange[0] > PRICE_BOUNDS.min || priceRange[1] < PRICE_BOUNDS.max

  const activeFilterChips = useMemo(() => {
    const chips = []

    selectedCategories.forEach((key) => {
      const label =
        FILTER_CATEGORIES.find((c) => c.key === key)?.label || key
      chips.push({
        id: `cat-${key}`,
        label,
        onRemove: () => toggleItem(setSelectedCategories, key),
      })
    })

    if (isPriceFiltered) {
      chips.push({
        id: 'price',
        label: `${formatINR(priceRange[0])} – ${formatINR(priceRange[1])}`,
        onRemove: () => handlePriceChange(DEFAULT_PRICE_RANGE),
      })
    }

    selectedMaterials.forEach((mat) => {
      chips.push({
        id: `mat-${mat}`,
        label: mat,
        onRemove: () => toggleItem(setSelectedMaterials, mat),
      })
    })

    selectedColors.forEach((color) => {
      chips.push({
        id: `col-${color}`,
        label: color,
        onRemove: () => toggleItem(setSelectedColors, color),
      })
    })

    availability.forEach((status) => {
      chips.push({
        id: `avail-${status}`,
        label: status === 'in-stock' ? 'In Stock' : 'Out of Stock',
        onRemove: () => toggleItem(setAvailability, status),
      })
    })

    if (minRating > 0) {
      chips.push({
        id: 'rating',
        label: `${minRating}+ Stars`,
        onRemove: () => handleMinRatingChange(0),
      })
    }

    if (searchQuery.trim()) {
      chips.push({
        id: 'search',
        label: `"${searchQuery.trim()}"`,
        onRemove: () => handleSearchChange(''),
      })
    }

    return chips
  }, [
    selectedCategories,
    isPriceFiltered,
    priceRange,
    selectedMaterials,
    selectedColors,
    availability,
    minRating,
    searchQuery,
    toggleItem,
    handlePriceChange,
    handleMinRatingChange,
    handleSearchChange,
  ])

  const sharedFilterProps = {
    selectedCategories,
    onToggleCategory: (key) => toggleItem(setSelectedCategories, key),
    priceRange,
    onPriceChange: handlePriceChange,
    selectedMaterials,
    onToggleMaterial: (mat) => toggleItem(setSelectedMaterials, mat),
    selectedColors,
    onToggleColor: (col) => toggleItem(setSelectedColors, col),
    availability,
    onAvailabilityChange: (status) => toggleItem(setAvailability, status),
    minRating,
    onMinRatingChange: handleMinRatingChange,
    onClearAll: handleClearAll,
    activeFilterCount: activeFilterChips.length,
    categoryCounts,
  }

  return (
    <div className="bg-cream">
      {/* Editorial Hero */}
      <ShopHero
        image={shopHeroImage}
        activeCategoryLabel={activeCategoryLabel}
      />

      {/* Horizontal Category Filter Bar */}
      <CategoryFilter
        activeCategory={activeCategoryForStrip}
        onSelectCategory={handleSelectTopCategory}
        counts={categoryCounts}
      />

      {/* Main Catalog Area */}
      <section ref={catalogRef} className="scroll-mt-24 py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="flex flex-col gap-10 lg:flex-row lg:gap-12 xl:gap-14">
            {/* Desktop Filter Sidebar */}
            <FilterSidebar {...sharedFilterProps} />

            {/* Right Content: Toolbar, Active Chips, Grid, Pagination */}
            <div className="min-w-0 flex-1">
              <ShopToolbar
                totalFound={filteredAndSortedProducts.length}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onOpenMobileFilters={() => setIsFilterDrawerOpen(true)}
                activeFilterCount={activeFilterChips.length}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
              />

              {/* Active Filter Chips */}
              {activeFilterChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-5">
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={chip.onRemove}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-beige/45 px-3 py-1.5 font-sans text-[11px] tracking-[0.06em] text-charcoal transition-colors hover:border-deep-walnut hover:text-deep-walnut"
                    >
                      <span>{chip.label}</span>
                      <X className="h-3 w-3" strokeWidth={1.6} />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="ml-2 cursor-pointer font-sans text-[11px] uppercase tracking-[0.16em] text-deep-walnut underline-offset-4 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Product Grid / List / Loading / Empty State */}
              <div className="mt-8">
                {isLoadingCatalog ? (
                  <ProductSkeleton count={8} />
                ) : (
                  <ProductGrid
                    products={paginatedProducts}
                    viewMode={viewMode}
                    onClearFilters={handleClearAll}
                  />
                )}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                perPage={perPage}
                onPerPageChange={handlePerPageChange}
                totalItems={filteredAndSortedProducts.length}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Mobile / Tablet Filter Drawer */}
      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        totalFound={filteredAndSortedProducts.length}
        {...sharedFilterProps}
      />
    </div>
  )
}
