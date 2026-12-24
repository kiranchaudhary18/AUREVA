import mongoose from 'mongoose'
import {
  DISCOUNT_TYPES,
  DISCOUNT_TYPE_VALUES,
  OFFER_DISPLAY_FREQUENCIES,
  OFFER_DISPLAY_FREQUENCY_VALUES,
  SLUG_REGEX,
} from '../constants/enums.js'

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Offer title is required'],
      trim: true,
      maxlength: [140, 'Offer title cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Offer slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'],
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Subtitle cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    discountLabel: {
      type: String,
      required: [true, 'Discount label is required'],
      trim: true,
      maxlength: [60, 'Discount label cannot exceed 60 characters'],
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
    applicableProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    applicableCategories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    discountType: {
      type: String,
      enum: {
        values: DISCOUNT_TYPE_VALUES,
        message: 'Invalid discount type: {VALUE}',
      },
      required: [true, 'Discount type is required'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value cannot be negative'],
      validate: {
        validator(value) {
          if (!Number.isFinite(value) || value <= 0) return false
          if (this.discountType === DISCOUNT_TYPES.PERCENTAGE && value > 100) {
            return false
          }
          return true
        },
        message:
          'Discount value must be greater than 0, and percentage discounts cannot exceed 100',
      },
    },
    maximumDiscount: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true
          return Number.isFinite(value) && value >= 0
        },
        message: 'Maximum discount must be a valid non-negative number',
      },
    },
    minimumOrderAmount: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order amount cannot be negative'],
    },
    startDate: {
      type: Date,
      required: [true, 'Offer start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Offer end date is required'],
      validate: {
        validator(value) {
          if (!value || !this.startDate) return true
          return value.getTime() >= this.startDate.getTime()
        },
        message: 'Offer endDate must be on or after startDate',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 1,
      min: [1, 'Priority must be at least 1'],
    },
    terms: {
      type: [String],
      default: [],
    },
    displayFrequency: {
      type: String,
      enum: {
        values: OFFER_DISPLAY_FREQUENCY_VALUES,
        message: 'Invalid display frequency: {VALUE}',
      },
      default: OFFER_DISPLAY_FREQUENCIES.PAGE_LOAD,
    },
    ctaText: {
      type: String,
      trim: true,
      default: 'Claim Offer',
      maxlength: [60, 'CTA text cannot exceed 60 characters'],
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

offerSchema.index({ isActive: 1, startDate: 1, endDate: 1, priority: 1 })

const Offer = mongoose.model('Offer', offerSchema)

export default Offer
