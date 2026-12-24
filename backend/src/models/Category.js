import mongoose from 'mongoose'
import { SLUG_REGEX } from '../constants/enums.js'

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [80, 'Category name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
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

categorySchema.index({ isActive: 1, displayOrder: 1 })
categorySchema.index({ parentCategory: 1 })

const Category = mongoose.model('Category', categorySchema)

export default Category
