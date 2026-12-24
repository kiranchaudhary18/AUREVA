import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  getAdminContactById,
  listAdminContacts,
  submitContactMessage,
  updateAdminContactStatus,
} from '../services/contactService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const submitContact = asyncHandler(async (req, res) => {
  const result = await submitContactMessage(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message:
      'Thank you for reaching out to AUREVA. Our team has received your message and will respond soon.',
    data: result,
  })
})

export const getAdminContacts = asyncHandler(async (req, res) => {
  const result = await listAdminContacts(req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contact messages fetched successfully',
    data: result,
  })
})

export const getAdminContactDetail = asyncHandler(async (req, res) => {
  const contact = await getAdminContactById(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contact message fetched successfully',
    data: { contact },
  })
})

export const patchAdminContactStatus = asyncHandler(async (req, res) => {
  const contact = await updateAdminContactStatus(
    req.params.id,
    req.body,
    req.authUserId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contact status updated successfully',
    data: { contact },
  })
})
