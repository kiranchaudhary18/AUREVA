import mongoose from 'mongoose'
import {
  CONTACT_INQUIRY_TYPES,
  CONTACT_STATUSES,
  CONTACT_STATUS_VALUES,
  EMAIL_REGEX,
} from '../constants/enums.js'

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [180, 'Subject cannot exceed 180 characters'],
    },
    inquiryType: {
      type: String,
      enum: {
        values: CONTACT_INQUIRY_TYPES,
        message: 'Invalid inquiry type: {VALUE}',
      },
      default: 'General Inquiry',
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters long'],
      maxlength: [3000, 'Message cannot exceed 3000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: CONTACT_STATUS_VALUES,
        message: 'Invalid contact status: {VALUE}',
      },
      default: CONTACT_STATUSES.PENDING,
    },
    statusNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Status note cannot exceed 500 characters'],
    },
    statusUpdatedAt: {
      type: Date,
      default: null,
    },
    statusUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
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

contactSchema.index({ status: 1, createdAt: -1 })
contactSchema.index({ email: 1 })

const Contact = mongoose.model('Contact', contactSchema)

export default Contact
