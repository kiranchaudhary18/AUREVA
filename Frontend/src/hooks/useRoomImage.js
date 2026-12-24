import { useCallback, useEffect, useRef, useState } from 'react'
import {
  readImageDimensions,
  revokeObjectUrlSafely,
  validateRoomImageFile,
} from '../utils/roomImageUtils'

const MIN_ZOOM = 0.75
const MAX_ZOOM = 2.5
const ZOOM_STEP = 0.25

/**
 * Manages uploaded room image lifecycle, local validation, safe object URL cleanup,
 * real backend Cloudinary upload progress/retry state, remote hydration on refresh,
 * and non-destructive preview rotation/zoom.
 * Never converts large images to base64 or stores image binaries in localStorage.
 */
export function useRoomImage({ onImageReplaced, onNotify } = {}) {
  const previewUrlRef = useRef(null)
  const lastFileRef = useRef(null)

  const [roomImage, setRoomImage] = useState(null)
  const [imageError, setImageError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [localProgress, setLocalProgress] = useState(0)

  // Real Cloudinary upload state (active when authenticated)
  const [uploadStatus, setUploadStatus] = useState('idle') // 'idle' | 'uploading' | 'success' | 'error'
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [aspectRatioWarning, setAspectRatioWarning] = useState('')

  // Non-destructive preview-only adjustments
  const [rotationDeg, setRotationDeg] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        revokeObjectUrlSafely(previewUrlRef.current)
        previewUrlRef.current = null
      }
    }
  }, [])

  const resetAdjustments = useCallback(() => {
    setRotationDeg(0)
    setZoom(1)
  }, [])

  const selectFile = useCallback(
    async (file, { skipClearSelections = false } = {}) => {
      const validation = validateRoomImageFile(file)
      if (!validation.valid) {
        setImageError(validation.error)
        return { ok: false, error: validation.error }
      }

      setImageError('')
      setUploadError('')
      setAspectRatioWarning('')
      setIsProcessing(true)
      setLocalProgress(45)
      lastFileRef.current = file

      const nextUrl = URL.createObjectURL(file)
      try {
        const dims = await readImageDimensions(nextUrl)
        if (previewUrlRef.current) {
          revokeObjectUrlSafely(previewUrlRef.current)
        }
        previewUrlRef.current = nextUrl

        setRoomImage({
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl: nextUrl,
          publicId: '',
          isRemote: false,
          width: dims.width,
          height: dims.height,
        })
        setLocalProgress(100)
        resetAdjustments()
        if (!skipClearSelections) {
          onImageReplaced?.()
        }
        return { ok: true, file, width: dims.width, height: dims.height }
      } catch (err) {
        revokeObjectUrlSafely(nextUrl)
        const message =
          err?.message ||
          'Unable to preview this image. Please try a different photo.'
        setImageError(message)
        return { ok: false, error: message }
      } finally {
        setIsProcessing(false)
        setLocalProgress(0)
      }
    },
    [onImageReplaced, resetAdjustments],
  )

  const beginUpload = useCallback(() => {
    setUploadStatus('uploading')
    setUploadProgress(5)
    setUploadError('')
  }, [])

  const applyUploadedImage = useCallback(
    (originalImage, { placementWarning = null } = {}) => {
      if (!originalImage?.url) return
      // Safe to revoke temporary local blob URL once secure Cloudinary URL is ready
      if (previewUrlRef.current) {
        revokeObjectUrlSafely(previewUrlRef.current)
        previewUrlRef.current = null
      }
      lastFileRef.current = null
      setRoomImage((prev) => ({
        file: null,
        name: prev?.name || 'Room Photo',
        size: originalImage.size ?? prev?.size ?? 0,
        type: originalImage.format ? `image/${originalImage.format}` : prev?.type || 'image/jpeg',
        previewUrl: originalImage.url,
        publicId: originalImage.publicId || '',
        isRemote: true,
        width: originalImage.width ?? prev?.width ?? null,
        height: originalImage.height ?? prev?.height ?? null,
      }))
      setUploadStatus('success')
      setUploadProgress(100)
      setUploadError('')
      setAspectRatioWarning(placementWarning || '')
      onNotify?.('Room photo saved securely')
    },
    [onNotify],
  )

  const setUploadFailed = useCallback((message) => {
    setUploadStatus('error')
    setUploadProgress(0)
    setUploadError(message || 'Unable to upload room photo. Please try again.')
  }, [])

  const loadRemoteImage = useCallback((originalImage, title = 'Room Photo') => {
    if (!originalImage?.url) return
    if (previewUrlRef.current) {
      revokeObjectUrlSafely(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setRoomImage({
      file: null,
      name: `${title} (Saved)`,
      size: originalImage.size ?? 0,
      type: originalImage.format ? `image/${originalImage.format}` : 'image/jpeg',
      previewUrl: originalImage.url,
      publicId: originalImage.publicId || '',
      isRemote: true,
      width: originalImage.width ?? null,
      height: originalImage.height ?? null,
    })
    setUploadStatus('success')
    setUploadProgress(100)
    setUploadError('')
    setImageError('')
    setAspectRatioWarning('')
  }, [])

  const removeImage = useCallback(() => {
    if (previewUrlRef.current) {
      revokeObjectUrlSafely(previewUrlRef.current)
      previewUrlRef.current = null
    }
    lastFileRef.current = null
    setRoomImage(null)
    setImageError('')
    setUploadStatus('idle')
    setUploadProgress(0)
    setUploadError('')
    setAspectRatioWarning('')
    setIsFullscreenOpen(false)
    resetAdjustments()
    onImageReplaced?.()
  }, [onImageReplaced, resetAdjustments])

  const rotateLeft = useCallback(() => {
    setRotationDeg((prev) => (prev - 90 + 360) % 360)
  }, [])

  const rotateRight = useCallback(() => {
    setRotationDeg((prev) => (prev + 90) % 360)
  }, [])

  const resetRotation = useCallback(() => {
    setRotationDeg(0)
  }, [])

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 100) / 100))
  }, [])

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 100) / 100))
  }, [])

  const fitToScreen = useCallback(() => {
    setZoom(1)
  }, [])

  return {
    roomImage,
    lastFileRef,
    imageError,
    isProcessing,
    localProgress,
    uploadStatus,
    uploadProgress,
    uploadError,
    aspectRatioWarning,
    setAspectRatioWarning,
    rotationDeg,
    zoom,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    isFullscreenOpen,
    setIsFullscreenOpen,
    selectFile,
    beginUpload,
    setUploadProgress,
    applyUploadedImage,
    setUploadFailed,
    loadRemoteImage,
    removeImage,
    rotateLeft,
    rotateRight,
    resetRotation,
    zoomIn,
    zoomOut,
    fitToScreen,
    resetAdjustments,
  }
}
