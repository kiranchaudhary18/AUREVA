import mongoose from 'mongoose'
import {
  HOMEPAGE_SECTION_TYPES,
  HOMEPAGE_SECTION_TYPE_VALUES,
} from '../constants/enums.js'

const hotspotSchema = new mongoose.Schema(
  {
    hotspotId: {
      type: String,
      required: [true, 'Hotspot ID is required'],
      trim: true,
    },
    furnitureName: {
      type: String,
      required: [true, 'Furniture name is required'],
      trim: true,
      maxlength: [100, 'Furniture name cannot exceed 100 characters'],
    },
    furnitureType: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Furniture type cannot exceed 60 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Tagline cannot exceed 200 characters'],
    },
    xPosition: {
      type: Number,
      required: [true, 'Hotspot xPosition is required'],
      min: [0, 'xPosition must be between 0 and 100'],
      max: [100, 'xPosition must be between 0 and 100'],
    },
    yPosition: {
      type: Number,
      required: [true, 'Hotspot yPosition is required'],
      min: [0, 'yPosition must be between 0 and 100'],
      max: [100, 'yPosition must be between 0 and 100'],
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    collection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      default: null,
    },
    destinationUrl: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnail: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, 'Hotspot display order cannot be negative'],
    },
  },
  { _id: false, suppressReservedKeysWarning: true },
)

const homepageSchema = new mongoose.Schema(
  {
    sectionId: {
      type: String,
      required: [true, 'Homepage sectionId is required'],
      unique: true,
      trim: true,
    },
    sectionType: {
      type: String,
      enum: {
        values: HOMEPAGE_SECTION_TYPE_VALUES,
        message: 'Invalid homepage section type: {VALUE}',
      },
      default: HOMEPAGE_SECTION_TYPES.LIFESTYLE,
    },
    title: {
      type: String,
      trim: true,
      default: '',
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [240, 'Subtitle cannot exceed 240 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    mobileImage: {
      type: String,
      trim: true,
      default: '',
    },
    ctaText: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'CTA text cannot exceed 80 characters'],
    },
    ctaDestination: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'CTA destination cannot exceed 300 characters'],
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, 'Display order cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    hotspots: {
      type: [hotspotSchema],
      default: [],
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

homepageSchema.index({ isActive: 1, displayOrder: 1 })
homepageSchema.index({ sectionType: 1, isActive: 1 })

const Homepage = mongoose.model('Homepage', homepageSchema)

export default Homepage
