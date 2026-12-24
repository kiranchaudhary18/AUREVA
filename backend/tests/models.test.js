import mongoose from 'mongoose'
import { describe, expect, it } from 'vitest'
import {
  Address,
  Cart,
  Category,
  Collection,
  Contact,
  Homepage,
  Newsletter,
  Offer,
  Order,
  Product,
  Review,
  User,
  Wishlist,
} from '../src/models/index.js'

const oid = () => new mongoose.Types.ObjectId()

describe('AUREVA Mongoose Models & Schema Validation', () => {
  it('registers all 13 models cleanly with no circular import errors', () => {
    const registered = mongoose.modelNames()
    const expected = [
      'User',
      'Address',
      'Category',
      'Product',
      'Collection',
      'Offer',
      'Homepage',
      'Cart',
      'Wishlist',
      'Order',
      'Review',
      'Contact',
      'Newsletter',
    ]

    for (const modelName of expected) {
      expect(registered).toContain(modelName)
    }
  })

  it('configures unique indexes on critical fields', () => {
    expect(User.schema.path('email').options.unique).toBe(true)
    expect(Product.schema.path('sku').options.unique).toBe(true)
    expect(Product.schema.path('slug').options.unique).toBe(true)
    expect(Category.schema.path('slug').options.unique).toBe(true)
    expect(Collection.schema.path('slug').options.unique).toBe(true)
    expect(Offer.schema.path('slug').options.unique).toBe(true)
    expect(Homepage.schema.path('sectionId').options.unique).toBe(true)
    expect(Order.schema.path('orderNumber').options.unique).toBe(true)
    expect(Cart.schema.path('user').options.unique).toBe(true)
    expect(Wishlist.schema.path('user').options.unique).toBe(true)
    expect(Newsletter.schema.path('email').options.unique).toBe(true)

    const reviewIndexes = Review.schema.indexes()
    expect(
      reviewIndexes.some(
        ([fields, opts]) =>
          fields.user === 1 && fields.product === 1 && opts?.unique === true,
      ),
    ).toBe(true)
  })

  it('excludes password from default User queries and JSON output', async () => {
    expect(User.schema.path('password').options.select).toBe(false)

    const user = new User({
      firstName: 'Aarav',
      lastName: 'Mehta',
      email: '  AARAV@Example.com ',
      password: 'hashed_password_placeholder',
    })

    await user.validate()
    expect(user.email).toBe('aarav@example.com')
    expect(user.fullName).toBe('Aarav Mehta')
    expect(user.toJSON().password).toBeUndefined()
  })

  it('rejects invalid User email and short password', () => {
    const user = new User({
      firstName: 'Test',
      email: 'not-an-email',
      password: 'short',
    })
    const err = user.validateSync()
    expect(err?.errors?.email).toBeDefined()
    expect(err?.errors?.password).toBeDefined()
  })

  it('rejects negative Product price and negative/non-integer stock', () => {
    const product = new Product({
      name: 'Invalid Chair',
      slug: 'invalid-chair',
      description: 'Test product',
      category: oid(),
      price: -100,
      sku: 'LIV-001',
      stock: -5,
    })
    const err = product.validateSync()
    expect(err?.errors?.price).toBeDefined()
    expect(err?.errors?.stock).toBeDefined()

    const floatStock = new Product({
      name: 'Float Stock Chair',
      slug: 'float-stock-chair',
      description: 'Test product',
      category: oid(),
      price: 1000,
      sku: 'LIV-002',
      stock: 2.5,
    })
    expect(floatStock.validateSync()?.errors?.stock).toBeDefined()
  })

  it('accepts valid Product with dimensions, variants, and indexes', async () => {
    const product = new Product({
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      description: 'Three-seater bouclé sofa',
      category: oid(),
      price: 48999,
      compareAtPrice: 56999,
      sku: 'liv-arlo-001',
      stock: 12,
      dimensions: { width: 228, depth: 94, height: 78, weight: 46, display: '228 W × 94 D × 78 H cm' },
    })
    await product.validate()
    expect(product.sku).toBe('LIV-ARLO-001')

    const textIndexExists = Product.schema
      .indexes()
      .some(([fields]) => Object.values(fields).includes('text'))
    expect(textIndexExists).toBe(true)
  })

  it('rejects Offer with percentage > 100 or endDate before startDate', () => {
    const offer = new Offer({
      title: 'Bad Offer',
      slug: 'bad-offer',
      discountLabel: '120% OFF',
      discountType: 'percentage',
      discountValue: 120,
      startDate: new Date('2027-01-01'),
      endDate: new Date('2026-01-01'),
    })
    const err = offer.validateSync()
    expect(err?.errors?.discountValue).toBeDefined()
    expect(err?.errors?.endDate).toBeDefined()
  })

  it('rejects invalid Homepage hotspot coordinates outside 0–100', () => {
    const page = new Homepage({
      sectionId: 'homepage-hero',
      sectionType: 'hero',
      hotspots: [
        {
          hotspotId: 'bad-spot',
          furnitureName: 'Sofa',
          xPosition: 120,
          yPosition: -5,
        },
      ],
    })
    const err = page.validateSync()
    expect(err?.errors?.['hotspots.0.xPosition']).toBeDefined()
    expect(err?.errors?.['hotspots.0.yPosition']).toBeDefined()
  })

  it('enforces Cart quantity integrity and Wishlist uniqueness', () => {
    const cart = new Cart({
      user: oid(),
      items: [{ product: oid(), quantity: 0 }],
    })
    expect(cart.validateSync()?.errors?.['items.0.quantity']).toBeDefined()

    const dupId = oid()
    const wishlist = new Wishlist({
      user: oid(),
      products: [dupId, dupId],
    })
    expect(wishlist.validateSync()?.errors?.products).toBeDefined()
  })

  it('validates Order snapshots and rejects invalid enums', () => {
    const badOrder = new Order({
      orderNumber: 'ORD-1001',
      user: oid(),
      items: [],
      shippingAddressSnapshot: {
        fullName: 'Riya',
        phone: '9876543210',
        addressLine1: '12 Oak Lane',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      billingAddressSnapshot: {
        fullName: 'Riya',
        phone: '9876543210',
        addressLine1: '12 Oak Lane',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
      },
      subtotal: 10000,
      grandTotal: 10000,
      orderStatus: 'unknown-status',
      paymentStatus: 'bogus-status',
    })
    const err = badOrder.validateSync()
    expect(err?.errors?.items).toBeDefined()
    expect(err?.errors?.orderStatus).toBeDefined()
    expect(err?.errors?.paymentStatus).toBeDefined()
  })

  it('validates Review rating range (1–5), Address defaults, Contact, and Newsletter', async () => {
    const badReview = new Review({
      user: oid(),
      product: oid(),
      rating: 6,
      comment: 'Too high rating',
    })
    expect(badReview.validateSync()?.errors?.rating).toBeDefined()

    const addr = new Address({
      user: oid(),
      fullName: 'Riya',
      phone: '9876543210',
      addressLine1: '12 Oak Lane',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
    })
    await addr.validate()
    expect(addr.addressType).toBe('home')
    expect(addr.country).toBe('India')

    const contact = new Contact({
      name: 'Kabir',
      email: 'KABIR@example.com',
      subject: 'Sofa dimensions',
      inquiryType: 'Product Information',
      message: 'Could you confirm the exact width?',
    })
    await contact.validate()
    expect(contact.email).toBe('kabir@example.com')

    const newsletter = new Newsletter({ email: '  USER@Example.com ' })
    await newsletter.validate()
    expect(newsletter.email).toBe('user@example.com')
    expect(newsletter.isSubscribed).toBe(true)
  })
})
