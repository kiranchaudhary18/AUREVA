import mongoose from 'mongoose'
import { SLUG_REGEX } from '../constants/enums.js'

const colorOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' },
  },
  { _id: false },
)

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
)

export const imageAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '', maxlength: 200 },
    isPrimary: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
)

const dimensionsSchema = new mongoose.Schema(
  {
    width: { type: Number, min: [0, 'Width cannot be negative'], default: null },
    depth: { type: Number, min: [0, 'Depth cannot be negative'], default: null },
    height: { type: Number, min: [0, 'Height cannot be negative'], default: null },
    weight: { type: Number, min: [0, 'Weight cannot be negative'], default: null },
    unit: { type: String, trim: true, default: 'cm' },
    display: { type: String, trim: true, default: '' },
  },
  { _id: false },
)

// Extensible variant structure for future size/material/color stock & price overrides
const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, trim: true, uppercase: true, default: '' },
    color: { type: String, trim: true, default: '' },
    material: { type: String, trim: true, default: '' },
    size: { type: String, trim: true, default: '' },
    priceDelta: { type: Number, default: 0 },
    stock: {
      type: Number,
      min: [0, 'Variant stock cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Variant stock must be an integer',
      },
    },
    image: { type: String, trim: true, default: '' },
  },
  { _id: true },
)

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Short description cannot exceed 400 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category reference is required'],
      index: true,
    },
    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    images: {
      type: [String],
      default: [],
    },
    imageAssets: {
      type: [imageAssetSchema],
      default: [],
    },
    thumbnail: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Product price cannot be negative'],
      validate: {
        validator: (value) => Number.isFinite(value) && value >= 0,
        message: 'Price must be a valid non-negative number',
      },
    },
    compareAtPrice: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true
          return Number.isFinite(value) && value >= 0
        },
        message: 'Compare-at price must be a valid non-negative number',
      },
    },
    sku: {
      type: String,
      required: [true, 'Product SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [64, 'SKU cannot exceed 64 characters'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be a whole number',
      },
    },
    material: {
      type: String,
      trim: true,
      default: '',
    },
    availableColors: {
      type: [colorOptionSchema],
      default: [],
    },
    dimensions: {
      type: dimensionsSchema,
      default: () => ({}),
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    averageRating: {
      type: Number,
      min: [0, 'Average rating cannot be below 0'],
      max: [5, 'Average rating cannot exceed 5'],
      default: 0,
    },
    reviewCount: {
      type: Number,
      min: [0, 'Review count cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Review count must be an integer',
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    metaTitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [160, 'Meta title cannot exceed 160 characters'],
    },
    metaDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: [320, 'Meta description cannot exceed 320 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v
        return ret
      },
    },
  },
)

// Indexes for search, catalog filtering, and sorting
productSchema.index({ name: 'text', description: 'text', shortDescription: 'text', tags: 'text', material: 'text' })
productSchema.index({ isActive: 1, category: 1, price: 1 })
productSchema.index({ isActive: 1, isFeatured: 1 })
productSchema.index({ isActive: 1, isNewArrival: 1 })
productSchema.index({ averageRating: -1 })

const Product = mongoose.model('Product', productSchema)

export default Product
