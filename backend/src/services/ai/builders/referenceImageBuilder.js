import { HTTP_STATUS } from '../../../constants/httpStatus.js'
import Product from '../../../models/Product.js'
import { ApiError } from '../../../utils/ApiError.js'
import { validateReferenceImageUrl } from '../utils/imageValidation.js'

const REFERENCE_PRODUCT_SELECT =
  'name slug description shortDescription thumbnail images material availableColors variants stock isActive'

/**
 * Prepares authoritative AUREVA product reference images strictly from MongoDB.
 * Never trusts frontend-supplied product prices or arbitrary image URLs.
 */
export async function buildFurnitureReferences(selectedFurniture = []) {
  if (!Array.isArray(selectedFurniture) || selectedFurniture.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Please select at least one active AUREVA product before generating a visualization.',
    )
  }

  const productIds = Array.from(
    new Set(
      selectedFurniture
        .map((item) => String(item.product?._id || item.product || '').trim())
        .filter(Boolean),
    ),
  )

  const docs = await Product.find({
    _id: { $in: productIds },
  }).select(REFERENCE_PRODUCT_SELECT)

  const productMap = new Map(docs.map((doc) => [String(doc._id), doc]))
  const references = []

  for (const item of selectedFurniture) {
    const pid = String(item.product?._id || item.product || '').trim()
    const product = productMap.get(pid)

    if (!product) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Selected product "${pid}" no longer exists.`,
      )
    }

    if (product.isActive === false) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Selected product "${product.name}" is currently inactive or unavailable.`,
      )
    }

    // Prefer variant-specific image when available, otherwise active color image, then thumbnail/first image
    let chosenImageUrl = product.thumbnail || product.images?.[0] || ''
    if (item.selectedVariantId && Array.isArray(product.variants)) {
      const variant = product.variants.find(
        (v) => String(v._id) === String(item.selectedVariantId),
      )
      if (variant?.image) chosenImageUrl = variant.image
    } else if (item.selectedColor && Array.isArray(product.availableColors)) {
      const color = product.availableColors.find(
        (c) =>
          String(c.name || '').trim().toLowerCase() ===
          String(item.selectedColor).trim().toLowerCase(),
      )
      if (color?.image) chosenImageUrl = color.image
    }

    // Validate URL when present; allow graceful text-guided fallback when a catalog
    // product does not yet have a Cloudinary image URL stored in MongoDB.
    const validatedUrl = chosenImageUrl
      ? validateReferenceImageUrl(chosenImageUrl, product.name)
      : null

    references.push({
      productId: String(product._id),
      productSlug: product.slug || '',
      name: product.name,
      referenceImageUrl: validatedUrl,
      hasReferenceImage: Boolean(validatedUrl),
      selectedVariantId: item.selectedVariantId || null,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || product.material || '',
      visualDescription: product.shortDescription || product.description || '',
      assignedPlacementAreaId: item.assignedPlacementAreaId || null,
      quantity: Math.max(1, Number(item.quantity || 1)),
    })
  }

  return references
}
