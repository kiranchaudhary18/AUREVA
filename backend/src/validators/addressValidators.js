import { z } from 'zod'
import { ADDRESS_TYPES, ADDRESS_TYPE_VALUES } from '../constants/enums.js'

const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/
const INDIA_POSTAL_REGEX = /^[1-9][0-9]{5}$/
const GENERAL_POSTAL_REGEX = /^[A-Za-z0-9\s-]{3,12}$/

function isValidPostalCode(postalCode, country = 'India') {
  const cleanCode = String(postalCode || '').trim()
  const cleanCountry = String(country || '').trim().toLowerCase()

  if (cleanCountry === 'india' || cleanCountry === 'in') {
    return INDIA_POSTAL_REGEX.test(cleanCode)
  }
  return GENERAL_POSTAL_REGEX.test(cleanCode)
}

const addressTypeSchema = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
  z.enum(ADDRESS_TYPE_VALUES, {
    errorMap: () => ({ message: 'Address type must be home, work, or other' }),
  }),
)

const baseAddressFields = {
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name cannot exceed 120 characters'),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .regex(PHONE_REGEX, 'Please provide a valid phone number'),
  addressLine1: z
    .string({ required_error: 'Address line 1 is required' })
    .trim()
    .min(3, 'Address line 1 must be at least 3 characters')
    .max(200, 'Address line 1 cannot exceed 200 characters'),
  addressLine2: z.string().trim().max(200).optional().default(''),
  city: z
    .string({ required_error: 'City is required' })
    .trim()
    .min(2, 'City must be at least 2 characters')
    .max(100, 'City cannot exceed 100 characters'),
  state: z
    .string({ required_error: 'State is required' })
    .trim()
    .min(2, 'State must be at least 2 characters')
    .max(100, 'State cannot exceed 100 characters'),
  postalCode: z
    .string({ required_error: 'Postal code is required' })
    .trim()
    .min(3, 'Postal code is too short')
    .max(16, 'Postal code cannot exceed 16 characters'),
  country: z
    .string({ required_error: 'Country is required' })
    .trim()
    .min(2, 'Country must be at least 2 characters')
    .max(80, 'Country cannot exceed 80 characters')
    .default('India'),
  addressType: addressTypeSchema.optional().default(ADDRESS_TYPES.HOME),
  isDefault: z.boolean().optional().default(false),
}

export const createAddressSchema = z
  .object(baseAddressFields)
  .strip()
  .refine((data) => isValidPostalCode(data.postalCode, data.country), {
    path: ['postalCode'],
    message: 'Postal code format is invalid for the specified country',
  })

export const updateAddressSchema = z
  .object(baseAddressFields)
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one address field to update',
  })

export { isValidPostalCode }
