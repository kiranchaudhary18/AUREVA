import fs from 'fs'
import mongoose from 'mongoose'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Cart from '../src/models/Cart.js'
import Offer from '../src/models/Offer.js'
import Product from '../src/models/Product.js'
import { bulkAddItemsToCart } from '../src/services/cartService.js'
import { bulkAddCartSchema } from '../src/validators/cartValidators.js'
import {
  buildBulkAddPayload,
  buildDreamHomeSummary,
  checkCustomizationPurchasability,
  DREAM_HOME_STORAGE_VERSION,
  groupDreamHomeByRoom,
  parseStoredDreamHomePayload,
  resolveItemPriceAndStock,
  serializeDreamHomePayload,
} from '../../Frontend/src/features/exploreHome/constants/dreamHomeConfig.js'
import { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } from '../../Frontend/src/features/exploreHome/constants/roomCameraConfig.js'

describe('AUREVA Virtual Home Visit – Step 15 My Dream Home & Cart Integration', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('groups items by room with accurate room-wise and overall estimates (only non-empty rooms)', () => {
    const items = [
      { entryKey: 'a', productId: 'p1', productSlug: 'arlo-lounge-sofa', roomId: 'living-room', quantity: 1 },
      { entryKey: 'b', productId: 'p2', productSlug: 'nordic-oak-coffee-table', roomId: 'living-room', quantity: 2 },
      { entryKey: 'c', productId: 'p3', productSlug: 'solace-king-bed', roomId: 'bedroom', quantity: 1 },
    ]
    const liveProducts = {
      'arlo-lounge-sofa': { mongoId: 'p1', price: 48999, inStock: true, stockCount: 5 },
      'nordic-oak-coffee-table': { mongoId: 'p2', price: 12499, inStock: true, stockCount: 8 },
      'solace-king-bed': { mongoId: 'p3', price: 54999, inStock: true, stockCount: 2 },
    }

    const groups = groupDreamHomeByRoom(items, liveProducts, ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER)
    expect(groups.map((g) => g.roomId)).toEqual(['living-room', 'bedroom'])
    expect(groups[0].itemCount).toBe(2)
    expect(groups[0].totalQuantity).toBe(3)
    expect(groups[0].estimatedSubtotal).toBe(48999 + 12499 * 2)

    const summary = buildDreamHomeSummary(items, liveProducts, ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER)
    expect(summary.roomCount).toBe(2)
    expect(summary.totalProducts).toBe(3)
    expect(summary.totalQuantity).toBe(4)
    expect(summary.estimatedTotal).toBe(48999 + 12499 * 2 + 54999)
    expect(summary.isComplete).toBe(true)
  })

  it('distinguishes real purchasable variants/colours from unavailable or preview-only options', () => {
    const product = {
      price: 20000,
      stockCount: 5,
      inStock: true,
      colorOptions: [{ name: 'Beige' }, { name: 'Charcoal' }],
      variants: [{ _id: 'v1', color: 'Beige', material: 'Oak', priceDelta: 3000, stock: 2 }],
    }

    const validVar = resolveItemPriceAndStock(product, { selectedVariantId: 'v1' })
    expect(validVar.price).toBe(23000)
    expect(validVar.stock).toBe(2)
    expect(validVar.inStock).toBe(true)

    const missingVar = resolveItemPriceAndStock(product, { selectedVariantId: 'deleted-v' })
    expect(missingVar.variantMissing).toBe(true)
    expect(missingVar.inStock).toBe(false)

    const badColor = checkCustomizationPurchasability({ selectedColor: 'Neon Blue' }, product)
    expect(badColor.isPurchasableColor).toBe(false)
    expect(badColor.notice).toMatch(/visual preview/i)
  })

  it('supports versioned storage serialization and legacy array migration', () => {
    const serialized = serializeDreamHomePayload([
      {
        productId: 'p1',
        productSlug: 'arlo-lounge-sofa',
        roomId: 'living-room',
        quantity: 2,
        price: 1, // must be stripped!
      },
    ])
    expect(serialized.version).toBe(DREAM_HOME_STORAGE_VERSION)
    expect(serialized.items[0].price).toBeUndefined()
    expect(parseStoredDreamHomePayload(serialized)).toHaveLength(1)
    expect(parseStoredDreamHomePayload([{ productSlug: 'legacy' }])).toHaveLength(1)
    expect(parseStoredDreamHomePayload(null)).toEqual([])
  })

  it('strips tampered prices, totals, discounts and 3D coordinates from bulk-add payloads & Zod schema', () => {
    const { payload } = buildBulkAddPayload(
      [
        {
          productId: '507f1f77bcf86cd799439011',
          productSlug: 'arlo-lounge-sofa',
          quantity: 1,
          price: 1,
          discount: 99999,
          position: [1, 2, 3],
        },
      ],
      {
        'arlo-lounge-sofa': { mongoId: '507f1f77bcf86cd799439011', name: 'Arlo Lounge Sofa' },
      },
    )
    expect(payload[0].price).toBeUndefined()
    expect(payload[0].discount).toBeUndefined()
    expect(payload[0].position).toBeUndefined()

    const parsed = bulkAddCartSchema.parse({
      items: [
        {
          productId: '507f1f77bcf86cd799439011',
          quantity: 2,
          selectedColor: 'Beige',
          price: 1,
          total: 2,
          inStock: true,
        },
      ],
    })
    expect(parsed.items[0].price).toBeUndefined()
    expect(parsed.items[0].total).toBeUndefined()
    expect(parsed.items[0].inStock).toBeUndefined()
  })

  it('executes server bulkAddItemsToCart preserving existing items, merging duplicates, clamping stock & handling partial failures', async () => {
    const existingProdId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439010')
    const sofaId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011')
    const outOfStockId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439012')
    const variantProdId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439013')
    const variantId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439099')
    const userId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439001')

    const productsList = [
      {
        _id: existingProdId,
        name: 'Existing Lamp',
        slug: 'existing-lamp',
        sku: 'LMP-1',
        price: 5000,
        stock: 10,
        isActive: true,
        availableColors: [],
        variants: [],
      },
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        sku: 'SOF-1',
        price: 48999,
        stock: 3,
        isActive: true,
        availableColors: [{ name: 'Beige' }, { name: 'Grey' }],
        variants: [],
      },
      {
        _id: outOfStockId,
        name: 'Camden Wardrobe',
        slug: 'camden-wardrobe',
        sku: 'WRD-1',
        price: 38000,
        stock: 0,
        isActive: true,
        availableColors: [],
        variants: [],
      },
      {
        _id: variantProdId,
        name: 'Custom Bed',
        slug: 'custom-bed',
        sku: 'BED-1',
        price: 50000,
        stock: 5,
        isActive: true,
        availableColors: [],
        variants: [
          { _id: variantId, color: 'Walnut', material: 'Teak', priceDelta: 5000, stock: 2 },
        ],
      },
    ]

    const cartDoc = {
      _id: new mongoose.Types.ObjectId(),
      user: userId,
      items: [
        {
          _id: new mongoose.Types.ObjectId(),
          product: existingProdId,
          quantity: 1,
          selectedColor: '',
          selectedMaterial: '',
        },
        {
          _id: new mongoose.Types.ObjectId(),
          product: sofaId,
          quantity: 1,
          selectedColor: 'Beige',
          selectedMaterial: '',
        },
      ],
      save: vi.fn().mockResolvedValue(true),
    }

    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockResolvedValue(productsList),
    })
    vi.spyOn(Offer, 'find').mockReturnValue({
      sort: vi.fn().mockResolvedValue([]),
    })
    vi.spyOn(Cart, 'findOne').mockImplementation(() => {
      const q = {
        populate: vi.fn().mockResolvedValue({
          ...cartDoc,
          items: cartDoc.items.map((it) => ({
            ...it,
            product: productsList.find((p) => String(p._id) === String(it.product)) || null,
          })),
        }),
        then: (resolve, reject) => Promise.resolve(cartDoc).then(resolve, reject),
      }
      return q
    })

    const result = await bulkAddItemsToCart(userId, [
      { productId: String(sofaId), selectedColor: 'Beige', quantity: 5 }, // clamp to +2 (total 3)
      { productId: String(sofaId), selectedColor: 'InvalidColor', quantity: 1 }, // validationError
      { productId: String(outOfStockId), quantity: 1 }, // unavailable (stock 0)
      { productId: String(variantProdId), variantId: String(variantId), quantity: 1 }, // variant OK (+5000 priceDelta)
      { productId: 'not-an-object-id', quantity: 1 }, // validationError
    ])

    expect(cartDoc.save).toHaveBeenCalledTimes(1)
    // Existing Lamp preserved!
    expect(cartDoc.items.some((i) => String(i.product) === String(existingProdId))).toBe(true)
    // Sofa duplicate merged & clamped to stock 3
    const sofaLine = cartDoc.items.find((i) => String(i.product) === String(sofaId))
    expect(sofaLine.quantity).toBe(3)

    expect(result.addedItems).toHaveLength(2)
    expect(result.addedItems[0]).toMatchObject({
      name: 'Arlo Lounge Sofa',
      quantity: 2,
      partial: true,
      unitPrice: 48999,
    })
    expect(result.addedItems[1]).toMatchObject({
      name: 'Custom Bed',
      quantity: 1,
      unitPrice: 55000,
    })
    expect(result.unavailableItems.length).toBeGreaterThanOrEqual(2)
    expect(result.validationErrors).toHaveLength(2)
    expect(result.cart.summary.cartSubtotal).toBe(5000 + 48999 * 3 + 50000)
  })

  it('registers POST /api/cart/bulk-add behind requireAuth and keeps navbar/footer isolated', () => {
    const routesSrc = fs.readFileSync('D:/AUREVA/backend/src/routes/cartRoutes.js', 'utf8')
    expect(routesSrc).toContain("router.use(requireAuth)")
    expect(routesSrc).toContain("router.post('/bulk-add'")

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
