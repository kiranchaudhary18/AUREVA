import { z } from 'zod'

export const newsletterEmailSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(160, 'Email address cannot exceed 160 characters'),
  })
  .strip()

export const listAdminNewsletterQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
    status: z.enum(['active', 'unsubscribed']).optional(),
  })
  .strip()
