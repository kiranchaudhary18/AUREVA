import mongoose from 'mongoose'
import {
  EMAIL_REGEX,
  USER_ROLES,
  USER_ROLE_VALUES,
} from '../constants/enums.js'

const accountSettingsSchema = new mongoose.Schema(
  {
    orderUpdates: {
      type: Boolean,
      default: true,
    },
    newArrivals: {
      type: Boolean,
      default: true,
    },
    designJournal: {
      type: Boolean,
      default: false,
    },
    smsDelivery: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
)

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [1, 'First name cannot be empty'],
      maxlength: [80, 'First name cannot exceed 80 characters'],
    },
    lastName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Last name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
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
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLE_VALUES,
        message: 'Invalid user role: {VALUE}',
      },
      default: USER_ROLES.CUSTOMER,
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    accountSettings: {
      type: accountSettingsSchema,
      default: () => ({}),
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password
        delete ret.tokenVersion
        delete ret.passwordResetTokenHash
        delete ret.passwordResetExpiresAt
        delete ret.__v
        return ret
      },
    },
    toObject: { virtuals: true },
  },
)

userSchema.virtual('fullName').get(function getFullName() {
  return [this.firstName, this.lastName].filter(Boolean).join(' ')
})

userSchema.index({ role: 1, isActive: 1 })

const User = mongoose.model('User', userSchema)

export default User
