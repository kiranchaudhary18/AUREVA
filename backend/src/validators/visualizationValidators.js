import { z } from 'zod'
import {
  VISUALIZATION_ROOM_TYPES,
  VISUALIZATION_STATUSES,
} from '../models/RoomVisualization.js'
import { MAX_LIMIT } from '../utils/pagination.js'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/
const SAFE_HTTPS_URL = /^https:\/\/.+/i

function sanitizePlainText(value) {
  return String(value ?? '')
    .replace(/\0/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
}

const percentCoord = z
  .number({ invalid_type_error: 'Coordinate must be a number' })
  .finite('Coordinate must be a finite number')
  .min(0, 'Coordinate cannot be less than 0')
  .max(100, 'Coordinate cannot exceed 100')

const polygonPointSchema = z
  .object({
    x: percentCoord,
    y: percentCoord,
  })
  .strict()

const placementAreaSchema = z
  .object({
    areaId: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(1, 'areaId is required').max(80)),
    areaName: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(1, 'Area name is required').max(80)),
    furnitureType: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional()
      .default('Not decided yet'),
    selectionType: z.enum(['rectangle', 'polygon']),
    coordinates: z.unknown(),
    placementInstructions: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(300))
      .optional()
      .default(''),
  })
  .strip()
  .superRefine((area, ctx) => {
    if (area.selectionType === 'rectangle') {
      const rectResult = z
        .object({
          x: percentCoord,
          y: percentCoord,
          width: percentCoord.refine((v) => v > 0, 'Rectangle width must be > 0'),
          height: percentCoord.refine((v) => v > 0, 'Rectangle height must be > 0'),
        })
        .strict()
        .safeParse(area.coordinates)

      if (!rectResult.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coordinates'],
          message: 'Rectangle coordinates must include valid x, y, width, and height between 0 and 100.',
        })
        return
      }
      const { x, y, width, height } = rectResult.data
      if (x + width > 100.01 || y + height > 100.01) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coordinates'],
          message: 'Rectangle bounds cannot exceed 100% of the image.',
        })
      }
      area.coordinates = rectResult.data
    } else if (area.selectionType === 'polygon') {
      const polyResult = z
        .object({
          points: z
            .array(polygonPointSchema)
            .min(3, 'Polygon must contain at least 3 points')
            .max(100, 'Polygon cannot exceed 100 points'),
        })
        .strict()
        .safeParse(area.coordinates)

      if (!polyResult.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coordinates'],
          message: 'Polygon coordinates must include at least 3 valid x/y points between 0 and 100.',
        })
        return
      }
      area.coordinates = polyResult.data
    }
  })

const selectedFurnitureItemSchema = z
  .object({
    productId: z
      .string({ required_error: 'productId is required' })
      .trim()
      .regex(OBJECT_ID_REGEX, 'Invalid product ID format'),
    selectedVariantId: z
      .string()
      .trim()
      .max(64)
      .nullable()
      .optional()
      .default(null),
    selectedColor: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional()
      .default(''),
    selectedMaterial: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(100))
      .optional()
      .default(''),
    assignedPlacementAreaId: z
      .string()
      .trim()
      .max(80)
      .nullable()
      .optional()
      .default(null),
    quantity: z
      .number()
      .int('Quantity must be an integer')
      .min(1, 'Quantity must be at least 1')
      .max(20, 'Quantity cannot exceed 20')
      .optional()
      .default(1),
  })
  .strip()

export const createVisualizationSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, 'Title must be at least 2 characters').max(120))
      .optional()
      .default('Untitled Room Design'),
    roomType: z.enum(VISUALIZATION_ROOM_TYPES, {
      errorMap: () => ({
        message: `Room type must be one of: ${VISUALIZATION_ROOM_TYPES.join(', ')}`,
      }),
    }),
    interiorStyle: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional()
      .default(''),
    colorPreference: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional()
      .default(''),
    placementInstructions: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(1000))
      .optional()
      .default(''),
  })
  .strip()

export const updateVisualizationSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().min(2, 'Title must be at least 2 characters').max(120))
      .optional(),
    roomType: z.enum(VISUALIZATION_ROOM_TYPES).optional(),
    interiorStyle: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional(),
    colorPreference: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(80))
      .optional(),
    placementInstructions: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(1000))
      .optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one editable field to update.',
  })

export const saveRoomImageSchema = z
  .object({
    originalImageUrl: z
      .string({ required_error: 'originalImageUrl is required' })
      .trim()
      .regex(SAFE_HTTPS_URL, 'originalImageUrl must be a valid HTTPS URL')
      .max(1000),
    originalImagePublicId: z
      .string()
      .trim()
      .max(240)
      .optional()
      .default(''),
    imageWidth: z.number().int().positive().max(20000).nullable().optional().default(null),
    imageHeight: z.number().int().positive().max(20000).nullable().optional().default(null),
    imageFormat: z
      .enum(['jpeg', 'jpg', 'png', 'webp'])
      .optional()
      .default('jpeg'),
    imageSize: z
      .number()
      .int()
      .positive()
      .max(5 * 1024 * 1024, 'Image size cannot exceed 5 MB')
      .nullable()
      .optional()
      .default(null),
  })
  .strip()

export const updatePlacementsSchema = z
  .object({
    placementAreas: z
      .array(placementAreaSchema)
      .max(20, 'Maximum of 20 placement areas allowed per design'),
  })
  .strip()
  .superRefine((data, ctx) => {
    const ids = new Set()
    for (const area of data.placementAreas) {
      if (ids.has(area.areaId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['placementAreas'],
          message: `Duplicate placement areaId "${area.areaId}".`,
        })
      }
      ids.add(area.areaId)
    }
  })

export const updateFurnitureSchema = z
  .object({
    selectedFurniture: z
      .array(selectedFurnitureItemSchema)
      .max(30, 'Maximum of 30 furniture selections allowed per design'),
  })
  .strip()

export const toggleFavouriteVersionSchema = z
  .object({
    isFavourite: z.boolean(),
  })
  .strip()

export const listVisualizationsQuerySchema = z
  .object({
    page: z.preprocess(
      (val) => (val === '' || val === undefined ? 1 : Number(val)),
      z.number().int().min(1),
    ),
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? 12 : Number(val)),
      z.number().int().min(1).max(MAX_LIMIT),
    ),
    status: z.enum(VISUALIZATION_STATUSES).optional(),
    search: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(100))
      .optional(),
    sort: z
      .enum(['newest', 'oldest', 'updated', 'title'])
      .optional()
      .default('newest'),
  })
  .strip()
