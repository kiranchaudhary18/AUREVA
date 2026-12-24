import { z } from 'zod'
import {
  CONTACT_INQUIRY_TYPES,
  CONTACT_STATUS_VALUES,
} from '../constants/enums.js'

function sanitizePlainText(value) {
  return String(value ?? '')
    .replace(/\0/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
}

const phoneSchema = z
  .string()
  .trim()
  .max(20, 'Phone number cannot exceed 20 characters')
  .refine(
    (value) => value === '' || /^[+]?[0-9\s\-()]{7,20}$/.test(value),
    'Please provide a valid phone number',
  )

/**
 * Accepts either `fullName` (used by ContactForm.jsx) or `name`, and includes
 * an optional hidden `website` honeypot field for lightweight spam protection.
 */
export const submitContactSchema = z
  .object({
    fullName: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, 'Name must be at least 2 characters').max(120))
      .optional(),
    name: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, 'Name must be at least 2 characters').max(120))
      .optional(),
    email: z
      .string({ required_error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(160, 'Email address cannot exceed 160 characters'),
    phone: phoneSchema.optional().default(''),
    subject: z
      .string({ required_error: 'Subject is required' })
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(3, 'Subject must be at least 3 characters long')
          .max(180, 'Subject cannot exceed 180 characters'),
      ),
    inquiryType: z
      .enum(CONTACT_INQUIRY_TYPES, {
        errorMap: () => ({ message: 'Please select a valid inquiry type' }),
      })
      .optional()
      .default('General Inquiry'),
    message: z
      .string({ required_error: 'Message is required' })
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(10, 'Message must be at least 10 characters long')
          .max(3000, 'Message cannot exceed 3000 characters'),
      ),
    website: z.string().trim().max(200).optional().default(''),
  })
  .strip()
  .refine((data) => Boolean(data.fullName || data.name), {
    path: ['fullName'],
    message: 'Full name is required',
  })
  .transform((data) => ({
    name: data.fullName || data.name,
    email: data.email,
    phone: data.phone,
    subject: data.subject,
    inquiryType: data.inquiryType,
    message: data.message,
    website: data.website,
  }))

export const listAdminContactsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(12),
    status: z.enum(CONTACT_STATUS_VALUES).optional(),
    inquiryType: z.enum(CONTACT_INQUIRY_TYPES).optional(),
  })
  .strip()

export const updateContactStatusSchema = z
  .object({
    status: z.enum(CONTACT_STATUS_VALUES),
    note: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(500, 'Status note cannot exceed 500 characters'))
      .optional()
      .default(''),
  })
  .strip()
