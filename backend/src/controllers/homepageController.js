import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  addHotspotToSection,
  createHomepageSection,
  deactivateHotspotInSection,
  deactivateHomepageSection,
  getActiveHotspots,
  getHomepageContent,
  getHomepageSectionByKey,
  updateHotspotInSection,
  updateHomepageSection,
} from '../services/homepageService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getHomepage = asyncHandler(async (_req, res) => {
  const sections = await getHomepageContent()

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Homepage content fetched successfully',
    data: { sections },
  })
})

export const getSectionByKey = asyncHandler(async (req, res) => {
  const section = await getHomepageSectionByKey(req.params.sectionKey)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Homepage section fetched successfully',
    data: { section },
  })
})

export const getHotspots = asyncHandler(async (req, res) => {
  const hotspots = await getActiveHotspots(req.validatedQuery || req.query)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Active hotspots fetched successfully',
    data: { hotspots },
  })
})

export const createSection = asyncHandler(async (req, res) => {
  const section = await createHomepageSection(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Homepage section created successfully',
    data: { section },
  })
})

export const updateSection = asyncHandler(async (req, res) => {
  const section = await updateHomepageSection(req.params.id, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Homepage section updated successfully',
    data: { section },
  })
})

export const deleteSection = asyncHandler(async (req, res) => {
  const section = await deactivateHomepageSection(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Homepage section deactivated successfully',
    data: { section },
  })
})

export const addHotspot = asyncHandler(async (req, res) => {
  const section = await addHotspotToSection(req.params.id, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Hotspot added successfully',
    data: { section },
  })
})

export const updateHotspot = asyncHandler(async (req, res) => {
  const section = await updateHotspotInSection(
    req.params.id,
    req.params.hotspotId,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Hotspot updated successfully',
    data: { section },
  })
})

export const deleteHotspot = asyncHandler(async (req, res) => {
  const section = await deactivateHotspotInSection(
    req.params.id,
    req.params.hotspotId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Hotspot deactivated successfully',
    data: { section },
  })
})
