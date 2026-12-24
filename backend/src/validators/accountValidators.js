import { z } from 'zod'
export { updateProfileSchema } from './authValidators.js'

/**
 * Notification preference keys aligned with the AUREVA Account Settings UI.
 * Uses .strip() so security-sensitive fields (role, email, isActive, password)
 * are always ignored.
 */
export const updateAccountSettingsSchema = z
  .object({
    orderUpdates: z.boolean().optional(),
    newArrivals: z.boolean().optional(),
    designJournal: z.boolean().optional(),
    smsDelivery: z.boolean().optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one account setting to update',
  })

export const accountActivityQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(10),
    type: z.enum(['all', 'order', 'account']).optional().default('all'),
  })
  .strip()
