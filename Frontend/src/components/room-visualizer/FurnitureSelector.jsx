import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { ALL_PRODUCTS, FILTER_CATEGORIES } from '../../data/products'
import { fetchCategories } from '../../services/categoryService'
import { fetchProducts } from '../../services/productService'
import { normalizeCategory, normalizeProduct } from '../../utils/apiAdapters'
import { InlineLoader } from '../common/InlineLoader'
import { FurnitureProductCard } from './FurnitureProductCard'
import { ProductDetailModal } from './ProductDetailModal'
import { SelectedFurnitureSummary } from './SelectedFurnitureSummary'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low-to-high', label: 'Price: Low to High' },
  { value: 'price-high-to-low', label: 'Price: High to Low' },
  { value: 'newest', label: 'New Arrivals' },
]

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All Availability' },
  { value: 'in-stock', label: 'In Stock' },
  { value: 'out-of-stock', label: 'Out of Stock' },
]

const PAGE_LIMIT = 9

const FURNITURE_TYPE_MATCHERS = {
  sofa: { label: 'Sofa', regex: /\b(sofa|couch|sectional|loveseat)\b/i },
  armchair: { label: 'Armchair', regex: /\b(chair|armchair|lounger|recliner|swivel)\b/i },
  'coffee-table': { label: 'Coffee Table', regex: /\b(coffee table|center table|side table)\b/i },
  'dining-table': { label: 'Dining Table', regex: /\b(dining table)\b/i },
  bed: { label: 'Bed', regex: /\b(bed|headboard|bedstead|daybed)\b/i, exclude: /\b(nightstand|bedside|mattress)\b/i },
  wardrobe: { label: 'Wardrobe', regex: /\b(wardrobe|armoire|closet|cupboard|cabinet)\b/i },
  bookshelf: { label: 'Bookshelf', regex: /\b(bookshelf|bookcase|shelving|shelf)\b/i },
  sideboard: { label: 'Sideboard', regex: /\b(sideboard|console|credenza|buffet)\b/i },
}

function normalizeRequestedTypes(rawTypes = [], placementAreas = []) {
  const keys = new Set()
  const addKey = (val) => {
    const slug = String(val || '').trim().toLowerCase().replace(/\s+/g, '-')
    if (slug && slug !== 'other' && slug !== 'other-furniture' && slug !== 'not-decided-yet') {
      if (FURNITURE_TYPE_MATCHERS[slug]) keys.add(slug)
    }
  }
  for (const t of rawTypes) addKey(t)
  for (const area of placementAreas) addKey(area?.furnitureType)
  return Array.from(keys)
}

function matchesRequestedFurnitureTypes(product, activeTypeKeys) {
  if (!activeTypeKeys || activeTypeKeys.length === 0) return true
  const text = [product?.name, product?.subcategory]
    .filter(Boolean)
    .join(' ')
  return activeTypeKeys.some((key) => {
    const matcher = FURNITURE_TYPE_MATCHERS[key]
    if (!matcher) return false
    if (matcher.exclude && matcher.exclude.test(text)) return false
    return matcher.regex.test(text)
  })
}

export function FurnitureSelector({
  selection,
  placementAreas = [],
  requestedFurnitureTypes = [],
  onBack,
  onBackToPlacement,
  onContinue,
  onNotify,
}) {
  const effectiveTypeKeys = useMemo(
    () => normalizeRequestedTypes(requestedFurnitureTypes, placementAreas),
    [requestedFurnitureTypes, placementAreas],
  )
  const effectiveTypeSignature = effectiveTypeKeys.join(',')
  const [matchSelectedTypes, setMatchSelectedTypes] = useState(
    effectiveTypeKeys.length > 0,
  )

  useEffect(() => {
    setMatchSelectedTypes(effectiveTypeKeys.length > 0)
  }, [effectiveTypeSignature, effectiveTypeKeys.length])

  const isStrictTypeFilterActive =
    matchSelectedTypes && effectiveTypeKeys.length > 0
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isUsingFallback, setIsUsingFallback] = useState(false)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [availability, setAvailability] = useState('all')
  const [page, setPage] = useState(1)

  const [previewProduct, setPreviewProduct] = useState(null)

  // Debounce search query (300ms) to avoid unnecessary API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Load real categories once from GET /api/categories
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCategories() {
      try {
        const res = await fetchCategories(
          { page: 1, limit: 30 },
          { signal: controller.signal },
        )
        if (!active) return
        const apiCats = res?.data?.categories
        if (Array.isArray(apiCats) && apiCats.length > 0) {
          setCategories([
            { slug: 'all', name: 'All Furniture' },
            ...apiCats.map(normalizeCategory).filter(Boolean),
          ])
        } else {
          setCategories(
            FILTER_CATEGORIES.map((c) => ({ slug: c.key, name: c.label })),
          )
        }
      } catch {
        if (!active) return
        setCategories(
          FILTER_CATEGORIES.map((c) => ({ slug: c.key, name: c.label })),
        )
      }
    }

    loadCategories()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  // Load real paginated products from GET /api/products
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCatalog() {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const params = {
          page: isStrictTypeFilterActive ? 1 : page,
          limit: isStrictTypeFilterActive ? 50 : PAGE_LIMIT,
          sort: sortBy,
          availability,
        }
        if (debouncedSearch) params.search = debouncedSearch
        if (!isStrictTypeFilterActive && activeCategory !== 'all') {
          params.category = activeCategory
        }

        const res = await fetchProducts(params, { signal: controller.signal })
        if (!active) return
        const apiList = res?.data?.products
        const apiPag = res?.data?.pagination
        if (Array.isArray(apiList)) {
          setProducts(apiList.map(normalizeProduct).filter(Boolean))
          setPagination({
            currentPage: apiPag?.currentPage || page,
            totalPages: Math.max(1, apiPag?.totalPages || 1),
            totalProducts: apiPag?.totalProducts ?? apiList.length,
          })
          setIsUsingFallback(false)
        } else {
          throw new Error('Unexpected catalog response')
        }
      } catch (err) {
        if (!active || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return
        }
        // Clean local fallback ONLY when backend catalog API is unreachable
        setProducts(ALL_PRODUCTS)
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalProducts: ALL_PRODUCTS.length,
        })
        setIsUsingFallback(true)
        setErrorMessage('')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadCatalog()
    return () => {
      active = false
      controller.abort()
    }
  }, [page, sortBy, availability, debouncedSearch, activeCategory, isStrictTypeFilterActive])

  // Apply strict furniture-type filter (when enabled) + offline fallback filtering
  const visibleProducts = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    let list = products.filter((product) => {
      if (isStrictTypeFilterActive) {
        if (!matchesRequestedFurnitureTypes(product, effectiveTypeKeys)) {
          return false
        }
      } else if (isUsingFallback && activeCategory !== 'all') {
        const cat = String(product.categorySlug || product.category || '').toLowerCase()
        if (!cat.includes(activeCategory.replace('-room', ''))) return false
      }
      if (isUsingFallback) {
        if (availability === 'in-stock' && product.inStock === false) return false
        if (availability === 'out-of-stock' && product.inStock !== false) return false
        if (q) {
          const haystack = [product.name, product.category, product.material]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!haystack.includes(q)) return false
        }
      }
      return true
    })
    if (isUsingFallback) {
      if (sortBy === 'price-low-to-high') {
        list = [...list].sort((a, b) => Number(a.price) - Number(b.price))
      } else if (sortBy === 'price-high-to-low') {
        list = [...list].sort((a, b) => Number(b.price) - Number(a.price))
      }
    }
    return list
  }, [
    isUsingFallback,
    isStrictTypeFilterActive,
    effectiveTypeKeys,
    products,
    debouncedSearch,
    activeCategory,
    availability,
    sortBy,
  ])

  const handleCardSelectToggle = (product) => {
    if (product.inStock === false) return
    const pid = String(product.mongoId || product.id || '')
    const existing = selection.selectedItems.find(
      (item) => item.productId === pid || item.productSlug === product.slug,
    )
    if (existing) {
      selection.removeSelection(existing.selectionKey)
      onNotify?.(`Removed ${product.name} from selection`)
    } else {
      const result = selection.addSelection({ product })
      if (result.ok) {
        onNotify?.(`Selected ${product.name}`)
      }
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
            Step 3 of 4
          </p>
          <h3 className="mt-1.5 font-serif text-[2.1rem] font-normal leading-tight text-charcoal sm:text-[2.45rem]">
            Find the Perfect Pieces for Your Space
          </h3>
          <p className="mt-2 max-w-xl font-sans text-[14px] leading-relaxed text-charcoal/72">
            Explore the AUREVA collection and discover furniture that
            complements your room.
          </p>
        </div>

        <span className="w-fit border border-walnut/40 bg-beige/45 px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-deep-walnut">
          {selection.totalCount} Selected
        </span>
      </div>

      {isUsingFallback && import.meta.env.DEV && (
        <p className="border border-walnut/35 bg-beige/35 px-4 py-2.5 font-sans text-[12px] text-deep-walnut">
          Showing local catalog preview data because the backend product API is
          currently unavailable.
        </p>
      )}

      {/* Main Split: Catalog Left + Sticky Summary Right */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8 xl:col-span-9">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-xs lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by name, category, or material..."
                aria-label="Search AUREVA furniture"
                className="h-10 w-full border border-charcoal/20 bg-white pl-10 pr-4 font-sans text-[13px] text-charcoal placeholder:text-charcoal/42 focus:border-deep-walnut focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={availability}
                onChange={(event) => {
                  setAvailability(event.target.value)
                  setPage(1)
                }}
                aria-label="Filter by availability"
                className="h-10 cursor-pointer border border-charcoal/20 bg-white px-3 font-sans text-[12px] text-charcoal focus:border-deep-walnut focus:outline-none"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value)
                  setPage(1)
                }}
                aria-label="Sort products"
                className="h-10 cursor-pointer border border-charcoal/20 bg-white px-3 font-sans text-[12px] text-charcoal focus:border-deep-walnut focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Matched Furniture Type Banner (when user selected Bed/Sofa/etc. in Steps 1–2) */}
          {effectiveTypeKeys.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-walnut/45 bg-beige/40 px-4 py-3">
              <p className="font-sans text-[12.5px] text-charcoal">
                {isStrictTypeFilterActive ? (
                  <>
                    Showing only{' '}
                    <strong className="font-semibold text-deep-walnut">
                      {effectiveTypeKeys
                        .map((k) => FURNITURE_TYPE_MATCHERS[k]?.label || k)
                        .join(', ')}
                    </strong>{' '}
                    based on your selection.
                  </>
                ) : (
                  <>
                    Showing all furniture categories. Your selection:{' '}
                    <strong className="font-semibold text-deep-walnut">
                      {effectiveTypeKeys
                        .map((k) => FURNITURE_TYPE_MATCHERS[k]?.label || k)
                        .join(', ')}
                    </strong>
                    .
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMatchSelectedTypes((prev) => !prev)
                  setActiveCategory('all')
                  setPage(1)
                }}
                className="cursor-pointer border border-charcoal/25 bg-cream px-3.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal"
              >
                {isStrictTypeFilterActive
                  ? 'Show All Furniture'
                  : `Show Only ${effectiveTypeKeys.map((k) => FURNITURE_TYPE_MATCHERS[k]?.label || k).join(', ')}`}
              </button>
            </div>
          )}

          {/* Real Category Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const slug = cat.slug || cat.key
              const isActive = !isStrictTypeFilterActive && activeCategory === slug
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setMatchSelectedTypes(false)
                    setActiveCategory(slug)
                    setPage(1)
                  }}
                  className={`shrink-0 cursor-pointer border px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition-colors ${
                    isActive
                      ? 'border-charcoal bg-charcoal text-cream'
                      : 'border-charcoal/18 bg-cream text-charcoal/80 hover:border-walnut'
                  }`}
                >
                  {cat.name || cat.label}
                </button>
              )
            })}
          </div>

          {/* Product Grid */}
          {isLoading ? (
            <div className="py-16">
              <InlineLoader label="Loading AUREVA collection..." />
            </div>
          ) : errorMessage ? (
            <div className="border border-deep-walnut/40 bg-beige/40 p-8 text-center font-sans text-[13.5px] text-deep-walnut">
              {errorMessage}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="border border-charcoal/12 bg-beige/25 px-6 py-14 text-center">
              <p className="font-serif text-2xl text-charcoal">
                No matching pieces found.
              </p>
              <p className="mt-2 font-sans text-[13.5px] text-charcoal/68">
                Try another keyword, availability setting, or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setDebouncedSearch('')
                  setActiveCategory('all')
                  setAvailability('all')
                  setMatchSelectedTypes(false)
                  setPage(1)
                }}
                className="mt-6 cursor-pointer border border-charcoal/25 px-6 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <FurnitureProductCard
                    key={product.mongoId || product.id}
                    product={product}
                    isSelected={selection.isProductSelected(product)}
                    onSelect={handleCardSelectToggle}
                    onPreview={setPreviewProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && !isUsingFallback && !isStrictTypeFilterActive && (
                <div className="flex items-center justify-between border-t border-charcoal/12 pt-5">
                  <p className="font-sans text-[12px] text-charcoal/62">
                    Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalProducts} pieces)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-cream px-3 font-sans text-[11px] uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(pagination.totalPages, p + 1))
                      }
                      className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-cream px-3 font-sans text-[11px] uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Selection Summary Panel */}
        <div className="lg:col-span-4 xl:col-span-3">
          <SelectedFurnitureSummary
            selectedItems={selection.selectedItems}
            placementAreas={placementAreas}
            onAssignArea={selection.assignPlacementArea}
            onUpdateQuantity={selection.updateQuantity}
            onRemove={selection.removeSelection}
            onClearAll={selection.clearSelections}
            onAddPlacementArea={onBackToPlacement}
          />
        </div>
      </div>

      {/* Step Navigation */}
      <div className="flex flex-col-reverse gap-3 border-t border-charcoal/12 pt-7 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-charcoal/25 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Back to Placement</span>
        </button>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          {selection.totalCount === 0 && (
            <p className="font-sans text-[12px] text-deep-walnut">
              Select at least one available AUREVA piece to continue.
            </p>
          )}
          <button
            type="button"
            disabled={selection.totalCount === 0}
            onClick={onContinue}
            className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Continue to Visualization Preview</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </button>
        </div>
      </div>

      {/* Quick Product Detail Modal */}
      <ProductDetailModal
        product={previewProduct}
        isOpen={Boolean(previewProduct)}
        onClose={() => setPreviewProduct(null)}
        placementAreas={placementAreas}
        isVariantSelected={selection.isVariantSelected}
        onSelectProduct={({
          product,
          selectedVariantId,
          selectedColor,
          selectedMaterial,
          placementAreaId,
        }) => {
          const res = selection.addSelection({
            product,
            selectedVariantId,
            selectedColor,
            selectedMaterial,
            placementAreaId,
          })
          if (res.ok) {
            onNotify?.(`Added ${product.name} to room selection`)
          } else if (res.reason === 'duplicate') {
            onNotify?.(`${product.name} is already selected`)
          }
        }}
      />
    </div>
  )
}
