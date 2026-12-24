import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createAddressForUser,
  deleteAddressForUser,
  getAddressByIdForUser,
  listAddressesForUser,
  setDefaultAddressForUser,
  updateAddressForUser,
} from '../services/addressService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await listAddressesForUser(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Addresses fetched successfully',
    data: { addresses },
  })
})

export const getAddressById = asyncHandler(async (req, res) => {
  const address = await getAddressByIdForUser(req.authUserId, req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Address fetched successfully',
    data: { address },
  })
})

export const createAddress = asyncHandler(async (req, res) => {
  const address = await createAddressForUser(req.authUserId, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Address created successfully',
    data: { address },
  })
})

export const updateAddress = asyncHandler(async (req, res) => {
  const address = await updateAddressForUser(
    req.authUserId,
    req.params.id,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Address updated successfully',
    data: { address },
  })
})

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await setDefaultAddressForUser(req.authUserId, req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Default address updated successfully',
    data: { address },
  })
})

export const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await deleteAddressForUser(req.authUserId, req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Address deleted successfully',
    data: { addresses },
  })
})
