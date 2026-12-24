import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import { ProductAccordion } from '../components/product/ProductAccordion'
import { ProductDimensions } from '../components/product/ProductDimensions'
import { ProductGallery } from '../components/product/ProductGallery'
import { ProductInfo } from '../components/product/ProductInfo'
import { ProductReviews } from '../components/product/ProductReviews'
import { ProductSpecifications } from '../components/product/ProductSpecifications'
import { RecentlyViewed } from '../components/product/RecentlyViewed'
import { RelatedProducts } from '../components/product/RelatedProducts'
import { getProductById, getProductDetails } from '../data/productDetails'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../hooks/useStore'
import { extractApiError } from '../services/api'
import { fetchProductBySlug, fetchRelatedProducts } from '../services/productService'
import {
  fetchProductReviews,
  fetchProductReviewSummary,
  submitReview,
} from '../services/reviewService'
import {
  isMongoObjectId,
  normalizeProduct,
  normalizeReview,
} from '../utils/apiAdapters'

export function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useStore()

  const [apiProduct, setApiProduct] = useState(null)
  const [apiRelated, setApiRelated] = useState(null)
  const [apiReviews, setApiReviews] = useState(null)
  const [apiReviewSummary, setApiReviewSummary] = useState(null)
  const [isLoadingProduct, setIsLoadingProduct] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadProduct() {
      setIsLoadingProduct(true)
      setApiProduct(null)
      setApiRelated(null)
      setApiReviews(null)
      setApiReviewSummary(null)

      try {
        const res = await fetchProductBySlug(id, { signal: controller.signal })
        if (!active) return
        const prod = normalizeProduct(res?.data?.product)
        setApiProduct(prod)

        if (prod?.slug) {
          fetchRelatedProducts(prod.slug, 4, { signal: controller.signal })
            .then((relRes) => {
              if (!active) return
              const relList = relRes?.data?.products
              if (Array.isArray(relList) && relList.length > 0) {
                setApiRelated(relList.map(normalizeProduct).filter(Boolean))
              }
            })
            .catch(() => {})
        }

        if (prod?.mongoId) {
          Promise.allSettled([
            fetchProductReviews(prod.mongoId, { page: 1, limit: 20 }, { signal: controller.signal }),
            fetchProductReviewSummary(prod.mongoId, { signal: controller.signal }),
          ]).then(([revRes, sumRes]) => {
            if (!active) return
            if (revRes.status === 'fulfilled') {
              const list = revRes.value?.data?.reviews
              if (Array.isArray(list)) {
                setApiReviews(list.map(normalizeReview))
              }
            }
            if (sumRes.status === 'fulfilled') {
              setApiReviewSummary(sumRes.value?.data?.summary || null)
            }
          })
        }
      } catch {
        // Gracefully fall back to local catalog if backend is unavailable or unseeded
        if (active) setApiProduct(null)
      } finally {
        if (active) setIsLoadingProduct(false)
      }
    }

    loadProduct()
    return () => {
      active = false
      controller.abort()
    }
  }, [id])

  const localBaseProduct = useMemo(() => getProductById(id), [id])
  const product = useMemo(() => {
    const fallback = getProductDetails(localBaseProduct)
    if (!apiProduct) return fallback
    return {
      ...(fallback || {}),
      ...apiProduct,
      gallery:
        apiProduct.images?.length > 0
          ? apiProduct.images.map((url, idx) => ({
              src: url,
              alt: `${apiProduct.name} view ${idx + 1}`,
              label: `View ${idx + 1}`,
            }))
          : fallback?.gallery || [],
      colorOptions:
        apiProduct.colorOptions?.length > 0
          ? apiProduct.colorOptions
          : fallback?.colorOptions || [],
      materialOptions: fallback?.materialOptions || [],
      sizeOptions: fallback?.sizeOptions || [],
      reviews: apiReviews !== null ? apiReviews : fallback?.reviews || [],
      relatedProducts: apiRelated || fallback?.relatedProducts || [],
      parsedDimensions: apiProduct.parsedDimensions || fallback?.parsedDimensions || null,
    }
  }, [apiProduct, localBaseProduct, apiReviews, apiRelated])

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState('Sand Beige')
  const [selectedMaterial, setSelectedMaterial] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [userReviews, setUserReviews] = useState([])
  const [justAdded, setJustAdded] = useState(false)
  const addedTimerRef = useRef(null)

  // Reset customization & gallery whenever route product changes
  useEffect(() => {
    if (!product) return
    setActiveImageIndex(0)
    setSelectedColor(product.colorOptions[0]?.name || 'Sand Beige')
    setSelectedMaterial(product.materialOptions[0] || null)
    setSelectedSize(product.sizeOptions[0] || null)
    setQuantity(1)
    setUserReviews([])
    setJustAdded(false)
  }, [product])

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    }
  }, [])

  if (isLoadingProduct && !product) {
    return <PageLoader label="Loading piece details..." />
  }

  // Elegant Not Found state for invalid product IDs
  if (!product) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 sm:py-36">
        <Container className="text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            Piece Unavailable
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-6xl">
            Product Not Found
          </h1>
          <p className="mx-auto mt-5 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/70">
            The piece you are looking for could not be found in our collection.
            Explore our catalog to discover timeless furniture.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
            >
              Browse Shop
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-charcoal"
            >
              Return Home
            </Link>
          </div>
        </Container>
      </section>
    )
  }

  const allReviews = [...userReviews, ...product.reviews]
  const totalReviews =
    apiReviewSummary?.totalReviews !== undefined
      ? apiReviewSummary.totalReviews
      : (product.reviewCount || product.reviews.length) + userReviews.length
  const averageRating =
    apiReviewSummary?.averageRating !== undefined && apiReviewSummary.totalReviews > 0
      ? apiReviewSummary.averageRating
      : allReviews.length > 0
        ? allReviews.reduce((sum, rev) => sum + rev.rating, 0) / allReviews.length
        : product.rating || 4.8

  const isSaved = isWishlisted(product.id)

  const handleSelectColor = (colorOption) => {
    setSelectedColor(colorOption.name)
    if (
      typeof colorOption.slideIndex === 'number' &&
      colorOption.slideIndex < product.gallery.length
    ) {
      setActiveImageIndex(colorOption.slideIndex)
    }
  }

  const buildCartPayload = (unitPrice) => ({
    ...product,
    price: unitPrice,
    selectedColor,
    selectedMaterial: selectedMaterial?.label,
    selectedSize: selectedSize?.label,
  })

  const handleAddToCart = (unitPrice) => {
    addToCart(buildCartPayload(unitPrice), quantity)
    setJustAdded(true)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    addedTimerRef.current = setTimeout(() => setJustAdded(false), 1800)
  }

  const handleBuyNow = async (unitPrice) => {
    await addToCart(buildCartPayload(unitPrice), quantity)
    if (isAuthenticated) {
      navigate('/checkout')
    } else {
      navigate('/login', {
        state: {
          from: { pathname: '/checkout' },
          reason: 'checkout',
        },
      })
    }
  }

  const handleAddReview = async (newReview) => {
    const mongoId =
      product.mongoId || (isMongoObjectId(product.id) ? product.id : null)
    if (isAuthenticated && mongoId) {
      try {
        await submitReview({
          productId: mongoId,
          rating: newReview.rating,
          title: newReview.title,
          comment: newReview.body,
        })
        showToast('Thank you! Your review has been submitted for approval.')
      } catch (err) {
        showToast(extractApiError(err, 'Unable to submit review.'))
      }
      return
    }
    setUserReviews((prev) => [newReview, ...prev])
    if (mongoId && !isAuthenticated) {
      showToast('Sign in to save verified reviews to your account')
    }
  }

  return (
    <div className="bg-cream">
      {/* Dynamic Breadcrumb Navigation */}
      <div className="border-b border-charcoal/10 bg-cream">
        <Container className="py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/60"
          >
            <Link to="/" className="transition-colors hover:text-deep-walnut">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
            <Link
              to="/shop"
              className="transition-colors hover:text-deep-walnut"
            >
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
            <Link
              to={`/collections/${product.categoryKey}`}
              className="transition-colors hover:text-deep-walnut"
            >
              {product.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
            <span className="text-charcoal">{product.name}</span>
          </nav>
        </Container>
      </div>

      {/* Main Two-Column Product Showcase */}
      <section className="py-10 sm:py-14 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
            {/* Left: Interactive Gallery */}
            <div className="lg:col-span-6 xl:col-span-7">
              <div className="lg:sticky lg:top-[108px]">
                <ProductGallery
                  images={product.gallery}
                  activeIndex={activeImageIndex}
                  onChangeIndex={setActiveImageIndex}
                  productName={product.name}
                />
              </div>
            </div>

            {/* Right: Product Info & Customization */}
            <div className="lg:col-span-6 xl:col-span-5">
              <ProductInfo
                product={product}
                selectedColor={selectedColor}
                onSelectColor={handleSelectColor}
                selectedMaterial={selectedMaterial}
                onSelectMaterial={setSelectedMaterial}
                selectedSize={selectedSize}
                onSelectSize={setSelectedSize}
                quantity={quantity}
                onQuantityChange={setQuantity}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onToggleWishlist={() => toggleWishlist(product)}
                isSaved={isSaved}
                averageRating={averageRating}
                totalReviews={totalReviews}
                justAdded={justAdded}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Product Highlights */}
      <ProductSpecifications />

      {/* Description, Specifications, Shipping & Returns, Warranty */}
      <ProductAccordion
        product={product}
        selectedColor={selectedColor}
        selectedMaterial={selectedMaterial}
        selectedSize={selectedSize}
      />

      {/* Dedicated Visual Dimensions Section */}
      <ProductDimensions
        dimensions={product.parsedDimensions}
        silhouette={product.silhouette}
      />

      {/* Customer Reviews */}
      <ProductReviews
        productName={product.name}
        reviews={allReviews}
        onAddReview={handleAddReview}
        averageRating={averageRating}
        totalReviews={totalReviews}
      />

      {/* Related Products */}
      <RelatedProducts products={product.relatedProducts} />

      {/* Recently Viewed (localStorage) */}
      <RecentlyViewed currentProductId={product.id} />
    </div>
  )
}
