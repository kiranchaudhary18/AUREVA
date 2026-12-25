import { z } from 'zod'

const historyMessageSchema = z
  .object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(500),
  })
  .strip()

export const consultationRequestSchema = z
  .object({
    message: z
      .string({ required_error: 'Please enter a message for the consultant.' })
      .trim()
      .min(1, 'Message cannot be empty.')
      .max(600, 'Message cannot exceed 600 characters.'),
    homeType: z.string().trim().max(40).optional().default(''),
    interiorStyle: z.string().trim().max(60).nullable().optional().default(null),
    furnitureCategories: z
      .array(z.string().trim().max(40))
      .max(8)
      .optional()
      .default([]),
    budgetRange: z.string().trim().max(40).nullable().optional().default(null),
    colorPreferences: z
      .array(z.string().trim().max(40))
      .max(8)
      .optional()
      .default([]),
    specialRequirements: z
      .array(z.string().trim().max(40))
      .max(8)
      .optional()
      .default([]),
    currentRoom: z.string().trim().max(40).nullable().optional().default(null),
    history: z.array(historyMessageSchema).max(10).optional().default([]),
  })
  .strip()

const summaryItemSchema = z
  .object({
    productId: z.string().trim().max(160).optional().default(''),
    productSlug: z.string().trim().toLowerCase().max(160).optional().default(''),
    roomId: z.string().trim().max(40).optional().default('living-room'),
    selectedColor: z.string().trim().max(60).optional().default(''),
    selectedMaterial: z.string().trim().max(80).optional().default(''),
    quantity: z.coerce.number().int().min(1).max(20).optional().default(1),
  })
  .strip()
  .refine((i) => Boolean(i.productId || i.productSlug), {
    message: 'Each item must include productId or productSlug',
  })

export const consultationSummarySchema = z
  .object({
    homeType: z.string().trim().max(40).optional().default(''),
    exploredRooms: z.array(z.string().trim().max(40)).max(20).optional().default([]),
    summaryText: z.string().trim().max(900).optional().default(''),
    preferences: z
      .object({
        interiorStyle: z.string().trim().max(60).nullable().optional().default(null),
        furnitureCategories: z.array(z.string().trim().max(40)).max(8).optional().default([]),
        budgetRange: z.string().trim().max(40).nullable().optional().default(null),
        colorPreferences: z.array(z.string().trim().max(40)).max(8).optional().default([]),
        specialRequirements: z.array(z.string().trim().max(40)).max(8).optional().default([]),
      })
      .strip()
      .optional()
      .default({}),
    items: z.array(summaryItemSchema).max(50).optional().default([]),
  })
  .strip()

export const ttsRequestSchema = z
  .object({
    text: z
      .string({ required_error: 'Text is required for speech synthesis.' })
      .trim()
      .min(1, 'Text cannot be empty.')
      .max(900, 'Text cannot exceed 900 characters.'),
    language: z.enum(['en', 'hi', 'auto']).optional().default('auto'),
    voice: z
      .enum(['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'])
      .optional(),
  })
  .strip()
