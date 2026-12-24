import { z } from 'zod'

const passwordStrengthSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password cannot exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

const emailSchema = z
  .string({ required_error: 'Email address is required' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address')
  .max(160, 'Email address cannot exceed 160 characters')

const phoneSchema = z
  .string()
  .trim()
  .max(20, 'Phone number cannot exceed 20 characters')
  .refine(
    (value) => value === '' || /^[+]?[0-9\s\-()]{7,20}$/.test(value),
    'Please provide a valid phone number',
  )

export const registerSchema = z
  .object({
    firstName: z
      .string({ required_error: 'First name is required' })
      .trim()
      .min(1, 'First name is required')
      .max(80, 'First name cannot exceed 80 characters'),
    lastName: z
      .string()
      .trim()
      .max(80, 'Last name cannot exceed 80 characters')
      .optional()
      .default(''),
    email: emailSchema,
    phone: phoneSchema.optional().default(''),
    password: passwordStrengthSchema,
    confirmPassword: z.string({
      required_error: 'Confirm password is required',
    }),
  })
  .strip()
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required'),
  })
  .strip()

export const updateProfileSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'First name cannot be empty')
      .max(80, 'First name cannot exceed 80 characters')
      .optional(),
    lastName: z
      .string()
      .trim()
      .max(80, 'Last name cannot exceed 80 characters')
      .optional(),
    phone: phoneSchema.optional(),
    profileImage: z
      .string()
      .trim()
      .max(500, 'Profile image URL cannot exceed 500 characters')
      .refine(
        (value) =>
          value === '' ||
          value.startsWith('https://') ||
          value.startsWith('http://') ||
          value.startsWith('/'),
        'Profile image must be a valid URL or path',
      )
      .optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one profile field to update',
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required' })
      .min(1, 'Current password is required'),
    newPassword: passwordStrengthSchema,
    confirmPassword: z.string({
      required_error: 'Confirm password is required',
    }),
  })
  .strip()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: 'New password must be different from your current password',
  })

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strip()

export const resetPasswordSchema = z
  .object({
    token: z
      .string({ required_error: 'Reset token is required' })
      .trim()
      .min(1, 'Reset token is required'),
    newPassword: passwordStrengthSchema,
    confirmPassword: z.string({
      required_error: 'Confirm password is required',
    }),
  })
  .strip()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
