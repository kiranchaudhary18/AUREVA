import mongoose from 'mongoose'
import { SLUG_REGEX } from '../constants/enums.js'

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      trim: true,
      maxlength: [120, 'Collection name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Collection slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'],
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [180, 'Subtitle cannot exceed 180 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    bannerImage: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnail: {
      type: String,
      trim: true,
      default: '',
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, 'Display order cannot be negative'],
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

collectionSchema.index({ isActive: 1, displayOrder: 1 })
collectionSchema.index({ isFeatured: 1, isActive: 1 })

const Collection = mongoose.model('Collection', collectionSchema)

export default Collection
