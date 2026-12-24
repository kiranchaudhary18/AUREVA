import { z } from 'zod'
import { ALLOWED_UPLOAD_FOLDERS } from '../config/cloudinary.js'

export const uploadFolderSchema = z
  .object({
    folder: z
      .string({ required_error: 'Upload folder is required' })
      .trim()
      .toLowerCase()
      .refine(
        (val) => ALLOWED_UPLOAD_FOLDERS.includes(val),
        `Invalid upload folder. Allowed values: ${ALLOWED_UPLOAD_FOLDERS.join(', ')}`,
      ),
    alt: z
      .string()
      .trim()
      .max(200, 'Alt text cannot exceed 200 characters')
      .optional()
      .default(''),
  })
  .strip()
