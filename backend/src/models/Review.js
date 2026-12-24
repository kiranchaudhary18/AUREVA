import mongoose from 'mongoose'
import { REVIEW_STATUSES, REVIEW_STATUS_VALUES } from '../constants/enums.js'

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
    },
    title: {
      type: String,
      trim: true,
      default: '',
      maxlength: [140, 'Review title cannot exceed 140 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: [2000, 'Review comment cannot exceed 2000 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: {
        values: REVIEW_STATUS_VALUES,
        message: 'Invalid review status: {VALUE}',
      },
      default: REVIEW_STATUSES.PENDING,
    },
    moderationNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Moderation note cannot exceed 500 characters'],
    },
    moderatedAt: {
      type: Date,
      default: null,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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

// Prevent duplicate reviews from the same user for the same product
reviewSchema.index({ user: 1, product: 1 }, { unique: true })
reviewSchema.index({ product: 1, isApproved: 1, createdAt: -1 })
reviewSchema.index({ product: 1, status: 1, createdAt: -1 })
reviewSchema.index({ status: 1, createdAt: -1 })

const Review = mongoose.model('Review', reviewSchema)

export default Review
