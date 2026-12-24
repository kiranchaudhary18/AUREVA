import { CATEGORIES } from '../data/categories'
import { ALL_PRODUCTS } from '../data/products'

/**
 * Maps AUREVA backend API documents into the exact prop shapes expected by
 * existing UI components, preserving full visual and fallback compatibility.
 */

const LOCAL_PRODUCT_IMAGES = new Map(
  ALL_PRODUCTS.map((p) => [p.id, p.image]),
)
const LOCAL_CATEGORY_IMAGES = new Map(
  CATEGORIES.map((c) => [c.slug || c.id, c.image]),
)

function resolveProductImage(url, slug) {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) return url
  return LOCAL_PRODUCT_IMAGES.get(slug) || url || ''
}

function resolveCategoryImage(url, slug) {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) return url
  return LOCAL_CATEGORY_IMAGES.get(slug) || url || ''
}

const CATEGORY_KEY_MAP = {
  'living-room': 'living',
  living: 'living',
  bedroom: 'bedroom',
  'dining-room': 'dining',
  dining: 'dining',
  office: 'office',
  outdoor: 'outdoor',
  decor: 'decor',
}

export function isMongoObjectId(value) {
  return typeof value === 'string' && /^[a-fA-F0-9]{24}$/.test(value)
}

export function normalizeUser(apiUser) {
  if (!apiUser) return null
  const fullName =
    apiUser.fullName ||
    [apiUser.firstName, apiUser.lastName].filter(Boolean).join(' ') ||
    apiUser.email

  return {
    id: apiUser.id || apiUser._id,
    firstName: apiUser.firstName || fullName.split(' ')[0] || '',
    lastName: apiUser.lastName || '',
    fullName,
    email: apiUser.email,
    phone: apiUser.phone || '',
    role: apiUser.role || 'customer',
    avatar: apiUser.profileImage || apiUser.avatar || null,
    profileImage: apiUser.profileImage || '',
    isEmailVerified: Boolean(apiUser.isEmailVerified),
    createdAt: apiUser.createdAt
      ? new Date(apiUser.createdAt).toLocaleDateString('en-IN', {
          month: 'long',
          year: 'numeric',
        })
      : 'Recent',
    createdAtIso: apiUser.createdAt || null,
    lastLogin: apiUser.lastLogin || null,
  }
}

export function normalizeProduct(apiProduct) {
  if (!apiProduct) return null
  const rawCatSlug =
    apiProduct.category?.slug ||
    (typeof apiProduct.category === 'string' ? apiProduct.category : '')
  const categoryKey = CATEGORY_KEY_MAP[rawCatSlug] || rawCatSlug || 'living'
  const categoryName =
    apiProduct.category?.name ||
    (typeof apiProduct.category === 'string' ? apiProduct.category : 'Furniture')

  const slug = apiProduct.slug || apiProduct.id
  const rawImages =
    Array.isArray(apiProduct.images) && apiProduct.images.length > 0
      ? apiProduct.images
      : apiProduct.thumbnail
        ? [apiProduct.thumbnail]
        : []
  const fallbackImg = resolveProductImage('', slug)
  const images =
    rawImages.length > 0
      ? rawImages.map((u) => resolveProductImage(u, slug))
      : fallbackImg
        ? [fallbackImg]
        : []

  const price = Number(apiProduct.price || 0)
  const originalPrice = apiProduct.compareAtPrice
    ? Number(apiProduct.compareAtPrice)
    : null

  const colorOptions = Array.isArray(apiProduct.availableColors)
    ? apiProduct.availableColors.map((c, idx) => ({
        name: c.name,
        hex: c.hex || '#D6C6B2',
        image: c.image || '',
        slideIndex: idx % Math.max(1, images.length),
      }))
    : []

  return {
    id: apiProduct.slug || apiProduct.id,
    mongoId: apiProduct.id || apiProduct._id,
    slug: apiProduct.slug || apiProduct.id,
    sku: apiProduct.sku || '',
    name: apiProduct.name,
    category: categoryName,
    categoryKey,
    categorySlug: rawCatSlug,
    image: resolveProductImage(apiProduct.thumbnail || images[0] || '', slug),
    images,
    price,
    originalPrice,
    inStock:
      apiProduct.inStock !== undefined
        ? Boolean(apiProduct.inStock)
        : Number(apiProduct.stock || 0) > 0,
    stockCount: Number(apiProduct.stock ?? 0),
    material: apiProduct.material || '',
    materialType: apiProduct.material || '',
    colors: colorOptions.map((c) => c.name),
    colorOptions,
    dimensions: apiProduct.dimensions?.display || '',
    parsedDimensions: apiProduct.dimensions || null,
    specifications: Array.isArray(apiProduct.specifications)
      ? apiProduct.specifications
      : [],
    highlights: Array.isArray(apiProduct.highlights) ? apiProduct.highlights : [],
    variants: Array.isArray(apiProduct.variants) ? apiProduct.variants : [],
    description: apiProduct.description || '',
    shortDescription: apiProduct.shortDescription || '',
    rating: Number(apiProduct.averageRating ?? 0),
    reviewCount: Number(apiProduct.reviewCount ?? 0),
    isFeatured: Boolean(apiProduct.isFeatured),
    isNewArrival: Boolean(apiProduct.isNewArrival),
    badge: apiProduct.isNewArrival
      ? 'New Arrival'
      : apiProduct.isFeatured
        ? 'Featured'
        : null,
    createdAt: apiProduct.createdAt || '',
    _fromApi: true,
  }
}

export function normalizeCategory(apiCat) {
  if (!apiCat) return null
  const slug = apiCat.slug || ''
  return {
    id: slug || apiCat.id,
    mongoId: apiCat.id || apiCat._id,
    slug,
    name: apiCat.name,
    description: apiCat.description || '',
    image: resolveCategoryImage(apiCat.image || '', slug),
    productCount: Number(apiCat.productCount ?? 0),
    to: `/collections/${CATEGORY_KEY_MAP[slug] || slug}`,
    _fromApi: true,
  }
}

export function normalizeCollection(apiCol, index = 0) {
  if (!apiCol) return null
  const slug = apiCol.slug || ''
  return {
    id: apiCol.id || slug,
    mongoId: apiCol.id || apiCol._id,
    slug,
    number: String(index + 1).padStart(2, '0'),
    name: apiCol.name,
    subtitle: apiCol.subtitle || '',
    description: apiCol.description || '',
    editorialIntro: apiCol.description || apiCol.subtitle || '',
    heroImage: apiCol.bannerImage || apiCol.thumbnail || '',
    coverImage: apiCol.thumbnail || apiCol.bannerImage || '',
    activeProductCount: Number(apiCol.activeProductCount ?? 0),
    categories: apiCol.category?.name ? [apiCol.category.name] : [],
    isFeatured: Boolean(apiCol.isFeatured),
    _fromApi: true,
  }
}

export function normalizeOffer(apiOffer) {
  if (!apiOffer) return null
  return {
    id: apiOffer.id || apiOffer.slug,
    mongoId: apiOffer.id || apiOffer._id,
    slug: apiOffer.slug,
    title: apiOffer.title,
    subtitle: apiOffer.subtitle || '',
    description: apiOffer.description || '',
    offerDescription: apiOffer.description || '',
    discountLabel: apiOffer.discountLabel,
    bannerImage: apiOffer.bannerImage || apiOffer.thumbnail || '',
    thumbnail: apiOffer.thumbnail || apiOffer.bannerImage || '',
    discountType: apiOffer.discountType,
    discountValue: Number(apiOffer.discountValue || 0),
    maximumDiscount: apiOffer.maximumDiscount ?? null,
    minimumOrderAmount: Number(apiOffer.minimumOrderAmount || 0),
    startDate: apiOffer.startDate,
    endDate: apiOffer.endDate,
    priority: Number(apiOffer.priority ?? 1),
    isActive: true,
    ctaText: apiOffer.ctaText || 'Explore Offer',
    terms: Array.isArray(apiOffer.terms) ? apiOffer.terms : [],
    applicableCategories: Array.isArray(apiOffer.applicableCategories)
      ? apiOffer.applicableCategories.map((c) => (typeof c === 'object' ? c.name : c))
      : [],
    applicableProducts: Array.isArray(apiOffer.applicableProducts)
      ? apiOffer.applicableProducts.map((p) => (typeof p === 'object' ? p.slug || p.id : p))
      : [],
    _fromApi: true,
  }
}

export function normalizeCartItem(apiItem) {
  const product = apiItem.product || {}
  const selectedColor = apiItem.selectedColor || ''
  const selectedMaterial = apiItem.selectedMaterial || ''
  const id = product.slug || apiItem.productId
  return {
    id,
    mongoId: apiItem.productId,
    cartItemId: apiItem.itemId,
    variantKey: [apiItem.productId, selectedColor, selectedMaterial].join('::'),
    name: product.name || 'Furniture Piece',
    slug: product.slug || apiItem.productId,
    sku: product.sku || '',
    image: resolveProductImage(product.image || '', product.slug || id),
    category: product.material || 'Furniture',
    price: Number(apiItem.unitPrice ?? product.price ?? 0),
    originalPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    selectedColor,
    selectedMaterial,
    quantity: Number(apiItem.quantity || 1),
    stockCount: Number(apiItem.availableStock ?? product.stock ?? 0),
    inStock: Boolean(apiItem.isInStock ?? apiItem.isAvailable),
    availabilityMessage: apiItem.availabilityMessage || null,
    _fromApi: true,
  }
}

export function normalizeAddress(apiAddr) {
  if (!apiAddr) return null
  return {
    id: apiAddr.id || apiAddr._id,
    fullName: apiAddr.fullName || '',
    phone: apiAddr.phone || '',
    building: apiAddr.addressLine1 || '',
    street: apiAddr.addressLine2 || '',
    addressLine1: apiAddr.addressLine1 || '',
    addressLine2: apiAddr.addressLine2 || '',
    city: apiAddr.city || '',
    state: apiAddr.state || '',
    pinCode: apiAddr.postalCode || '',
    postalCode: apiAddr.postalCode || '',
    country: apiAddr.country || 'India',
    addressType: apiAddr.addressType || 'home',
    isDefault: Boolean(apiAddr.isDefault),
    _fromApi: true,
  }
}

export function toBackendAddressPayload(formAddress) {
  const addressLine1 = (formAddress.addressLine1 || formAddress.building || '').trim()
  const addressLine2 = (
    formAddress.addressLine2 ||
    [formAddress.street, formAddress.landmark].filter(Boolean).join(', ') ||
    ''
  ).trim()

  return {
    fullName: (formAddress.fullName || '').trim(),
    phone: (formAddress.phone || '').trim(),
    addressLine1,
    addressLine2,
    city: (formAddress.city || '').trim(),
    state: (formAddress.state || '').trim(),
    postalCode: String(formAddress.postalCode || formAddress.pinCode || '').trim(),
    country: (formAddress.country || 'India').trim(),
    addressType: (formAddress.addressType || 'home').toLowerCase(),
    isDefault: Boolean(formAddress.isDefault),
  }
}

export function normalizeOrder(apiOrder) {
  if (!apiOrder) return null
  const statusLabelMap = {
    pending: 'Pending',
    placed: 'Order Placed',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  }

  return {
    id: apiOrder.id,
    reference: apiOrder.orderNumber,
    orderNumber: apiOrder.orderNumber,
    status: statusLabelMap[apiOrder.orderStatus] || apiOrder.orderStatus,
    rawStatus: apiOrder.orderStatus,
    paymentStatus: apiOrder.paymentStatus,
    paymentMethod:
      apiOrder.paymentMethod === 'online' ? 'Online Payment (Razorpay)' : 'Cash on Delivery',
    rawPaymentMethod: apiOrder.paymentMethod,
    createdAtIso: apiOrder.createdAt,
    placedAt: apiOrder.createdAt
      ? new Date(apiOrder.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '',
    deliveryAddress: apiOrder.shippingAddress
      ? {
          fullName: apiOrder.shippingAddress.fullName,
          phone: apiOrder.shippingAddress.phone,
          building: apiOrder.shippingAddress.addressLine1,
          street: apiOrder.shippingAddress.addressLine2 || '',
          city: apiOrder.shippingAddress.city,
          state: apiOrder.shippingAddress.state,
          pinCode: apiOrder.shippingAddress.postalCode,
          country: apiOrder.shippingAddress.country,
        }
      : null,
    billingAddress: apiOrder.billingAddress || null,
    items: (apiOrder.items || []).map((item) => ({
      id: item.productId,
      name: item.name,
      image: item.image,
      sku: item.sku,
      price: item.unitPrice,
      quantity: item.quantity,
      selectedColor: item.selectedColor || null,
      selectedMaterial: item.selectedMaterial || null,
      discount: item.discount || 0,
      finalItemTotal: item.finalItemTotal,
    })),
    subtotal: apiOrder.pricing?.subtotal ?? 0,
    discountTotal: apiOrder.pricing?.discountTotal ?? 0,
    deliveryCharge: apiOrder.pricing?.shippingCharge ?? 0,
    taxAmount: apiOrder.pricing?.taxAmount ?? 0,
    total: apiOrder.pricing?.grandTotal ?? 0,
    currency: apiOrder.currency || 'INR',
    deliveryMethod: { label: apiOrder.deliveryMethod === 'express' ? 'Express Delivery' : 'Standard Delivery' },
    statusHistory: apiOrder.statusHistory || [],
    canCancel: ['pending', 'placed', 'confirmed', 'processing'].includes(
      apiOrder.orderStatus,
    ),
    isDemoOrder: false,
    _fromApi: true,
  }
}

export function normalizeReview(apiReview) {
  return {
    id: apiReview.id,
    author: apiReview.reviewerName || 'AUREVA Client',
    rating: Number(apiReview.rating || 5),
    title: apiReview.title || '',
    body: apiReview.comment || '',
    images: Array.isArray(apiReview.images) ? apiReview.images : [],
    date: apiReview.createdAt
      ? new Date(apiReview.createdAt).toLocaleDateString('en-US', {
          month: 'long',
          day: '2-digit',
          year: 'numeric',
        })
      : '',
    verified: Boolean(apiReview.isVerifiedPurchase),
    _fromApi: true,
  }
}
