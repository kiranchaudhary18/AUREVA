import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FURNITURE_ASSETS, getFurnitureAssetById } from '../constants/furnitureAssets'
import {
  ARRANGEMENT_STORAGE_KEY,
  clampToRoomBounds,
  getFurnitureFootprint,
  getRotationStepRad,
  sanitizeArrangementData,
  validatePlacement,
} from '../constants/placementConfig'

const MAX_HISTORY = 30

function readStoredArrangements(layoutId) {
  if (typeof window === 'undefined') return { overrides: {}, removedIds: [] }
  try {
    const raw = window.sessionStorage.getItem(ARRANGEMENT_STORAGE_KEY)
    if (!raw) return { overrides: {}, removedIds: [] }
    const parsed = JSON.parse(raw)
    const bucket = parsed?.[layoutId || 'default'] || parsed
    return sanitizeArrangementData(bucket)
  } catch {
    return { overrides: {}, removedIds: [] }
  }
}

function writeStoredArrangements(layoutId, data) {
  if (typeof window === 'undefined') return
  try {
    const raw = window.sessionStorage.getItem(ARRANGEMENT_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    const safeRoot = parsed && typeof parsed === 'object' ? parsed : {}
    safeRoot[layoutId || 'default'] = {
      overrides: data.overrides,
      removedIds: data.removedIds,
    }
    window.sessionStorage.setItem(ARRANGEMENT_STORAGE_KEY, JSON.stringify(safeRoot))
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

/**
 * Centralized interactive 3D room arrangement state hook (Step 13):
 * - Manages live position, rotation, removal, replacement preview, and confirmation.
 * - Validates room bounds, doorway clearance, and furniture overlap live.
 * - Maintains Undo / Redo stacks, Reset Room, and Save / Restore in sessionStorage.
 */
export function useRoomArrangement({ layoutId = 'default' } = {}) {
  const [data, setData] = useState(() => readStoredArrangements(layoutId))
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])
  const [isArrangeMode, setIsArrangeMode] = useState(false)
  const [validationError, setValidationError] = useState(null)
  const [lastValidSnapshot, setLastValidSnapshot] = useState({})
  const [pendingReplacement, setPendingReplacement] = useState(null)
  const [savedNoticeTick, setSavedNoticeTick] = useState(0)

  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    setData(readStoredArrangements(layoutId))
    setPast([])
    setFuture([])
    setValidationError(null)
    setPendingReplacement(null)
  }, [layoutId])

  const pushHistory = useCallback((prevSnapshot) => {
    setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), prevSnapshot])
    setFuture([])
  }, [])

  const getEffectiveRoomItems = useCallback((roomId, snapshot = dataRef.current) => {
    const removedSet = new Set(snapshot.removedIds || [])
    return FURNITURE_ASSETS.filter(
      (a) => a.roomId === roomId && !removedSet.has(a.furnitureId || a.id),
    ).map((a) => {
      const fid = a.furnitureId || a.id
      const ov = snapshot.overrides?.[fid]
      return {
        ...a,
        position: ov?.position || a.position,
        rotationY: ov?.rotationY ?? a.rotation?.[1] ?? 0,
        productSlug: ov?.productSlug ?? a.productSlug,
      }
    })
  }, [])

  const getEffectiveTransform = useCallback(
    (asset) => {
      if (!asset) return null
      const fid = asset.furnitureId || asset.id
      if (data.removedIds.includes(fid)) return { removed: true }
      const ov = data.overrides[fid]
      if (!ov) {
        return {
          removed: false,
          position: asset.position,
          rotationY: asset.rotation?.[1] ?? 0,
          status: 'confirmed',
          productSlug: asset.productSlug,
        }
      }
      return {
        removed: false,
        position: ov.position,
        rotationY: ov.rotationY,
        status: ov.status || 'draft',
        productSlug: ov.productSlug ?? asset.productSlug,
      }
    },
    [data],
  )

  const moveItem = useCallback(
    (furnitureId, nextPos, { recordHistory = true } = {}) => {
      const asset = getFurnitureAssetById(furnitureId)
      if (!asset) return { valid: false, reason: 'Furniture item not found.' }
      const fid = asset.furnitureId || asset.id
      const curOv = dataRef.current.overrides[fid]
      const rotY = curOv?.rotationY ?? asset.rotation?.[1] ?? 0
      const [w, d] = getFurnitureFootprint(asset)
      const clampedPos = clampToRoomBounds(nextPos, w, d, rotY, asset.roomId)

      const others = getEffectiveRoomItems(asset.roomId)
      const result = validatePlacement(
        {
          ...asset,
          furnitureId: fid,
          position: clampedPos,
          rotationY: rotY,
          footprint: [w, d],
        },
        others,
        asset.roomId,
      )

      if (result.valid) {
        setLastValidSnapshot((prev) => ({
          ...prev,
          [fid]: { position: clampedPos, rotationY: rotY },
        }))
        setValidationError(null)
      } else {
        setValidationError({ furnitureId: fid, reason: result.reason })
      }

      if (recordHistory) pushHistory(dataRef.current)
      setData((prev) => ({
        ...prev,
        overrides: {
          ...prev.overrides,
          [fid]: {
            furnitureId: fid,
            productSlug: curOv?.productSlug ?? asset.productSlug,
            roomId: asset.roomId,
            position: clampedPos,
            rotationY: rotY,
            scale: curOv?.scale || asset.scale || [1, 1, 1],
            variant: curOv?.variant || '',
            status: result.valid ? 'draft' : 'invalid',
          },
        },
      }))

      return result
    },
    [getEffectiveRoomItems, pushHistory],
  )

  const nudgeItem = useCallback(
    (furnitureId, dx = 0, dz = 0) => {
      const asset = getFurnitureAssetById(furnitureId)
      if (!asset) return
      const fid = asset.furnitureId || asset.id
      const curPos = dataRef.current.overrides[fid]?.position || asset.position
      return moveItem(fid, [curPos[0] + dx, curPos[1], curPos[2] + dz])
    },
    [moveItem],
  )

  const rotateItem = useCallback(
    (furnitureId, direction = 1) => {
      const asset = getFurnitureAssetById(furnitureId)
      if (!asset) return { valid: false }
      const fid = asset.furnitureId || asset.id
      const curOv = dataRef.current.overrides[fid]
      const curPos = curOv?.position || asset.position
      const curRot = curOv?.rotationY ?? asset.rotation?.[1] ?? 0
      const nextRot = curRot + direction * getRotationStepRad()
      const [w, d] = getFurnitureFootprint(asset)
      const clampedPos = clampToRoomBounds(curPos, w, d, nextRot, asset.roomId)

      const others = getEffectiveRoomItems(asset.roomId)
      const result = validatePlacement(
        {
          ...asset,
          furnitureId: fid,
          position: clampedPos,
          rotationY: nextRot,
          footprint: [w, d],
        },
        others,
        asset.roomId,
      )

      if (result.valid) {
        setLastValidSnapshot((prev) => ({
          ...prev,
          [fid]: { position: clampedPos, rotationY: nextRot },
        }))
        setValidationError(null)
      } else {
        setValidationError({ furnitureId: fid, reason: result.reason })
      }

      pushHistory(dataRef.current)
      setData((prev) => ({
        ...prev,
        overrides: {
          ...prev.overrides,
          [fid]: {
            furnitureId: fid,
            productSlug: curOv?.productSlug ?? asset.productSlug,
            roomId: asset.roomId,
            position: clampedPos,
            rotationY: nextRot,
            scale: curOv?.scale || asset.scale || [1, 1, 1],
            variant: curOv?.variant || '',
            status: result.valid ? 'draft' : 'invalid',
          },
        },
      }))

      return result
    },
    [getEffectiveRoomItems, pushHistory],
  )

  const revertToLastValid = useCallback((furnitureId) => {
    const asset = getFurnitureAssetById(furnitureId)
    if (!asset) return
    const fid = asset.furnitureId || asset.id
    const safe = lastValidSnapshot[fid] || {
      position: asset.position,
      rotationY: asset.rotation?.[1] ?? 0,
    }
    setValidationError(null)
    setData((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [fid]: {
          ...prev.overrides[fid],
          furnitureId: fid,
          roomId: asset.roomId,
          position: safe.position,
          rotationY: safe.rotationY,
          status: 'draft',
        },
      },
    }))
  }, [lastValidSnapshot])

  const resetItem = useCallback(
    (furnitureId) => {
      const asset = getFurnitureAssetById(furnitureId)
      if (!asset) return
      const fid = asset.furnitureId || asset.id
      pushHistory(dataRef.current)
      setValidationError(null)
      setData((prev) => {
        const nextOverrides = { ...prev.overrides }
        delete nextOverrides[fid]
        return {
          ...prev,
          overrides: nextOverrides,
          removedIds: prev.removedIds.filter((id) => id !== fid),
        }
      })
    },
    [pushHistory],
  )

  const removeItem = useCallback(
    (furnitureId) => {
      if (!furnitureId) return
      pushHistory(dataRef.current)
      setValidationError(null)
      setData((prev) => ({
        ...prev,
        removedIds: prev.removedIds.includes(furnitureId)
          ? prev.removedIds
          : [...prev.removedIds, furnitureId],
      }))
    },
    [pushHistory],
  )

  const confirmPlacement = useCallback(
    (furnitureId) => {
      if (validationError?.furnitureId === furnitureId) {
        return { ok: false, reason: validationError.reason }
      }
      setData((prev) => {
        const cur = prev.overrides[furnitureId]
        if (!cur) return prev
        const next = {
          ...prev,
          overrides: {
            ...prev.overrides,
            [furnitureId]: { ...cur, status: 'confirmed' },
          },
        }
        writeStoredArrangements(layoutId, next)
        return next
      })
      setSavedNoticeTick((n) => n + 1)
      return { ok: true }
    },
    [layoutId, validationError],
  )

  const saveArrangement = useCallback(() => {
    writeStoredArrangements(layoutId, dataRef.current)
    setSavedNoticeTick((n) => n + 1)
    return { ok: true }
  }, [layoutId])

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast
      const previous = prevPast[prevPast.length - 1]
      setFuture((f) => [dataRef.current, ...f.slice(0, MAX_HISTORY - 1)])
      setData(previous)
      setValidationError(null)
      return prevPast.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture
      const next = prevFuture[0]
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), dataRef.current])
      setData(next)
      setValidationError(null)
      return prevFuture.slice(1)
    })
  }, [])

  const resetRoom = useCallback(
    (roomId) => {
      if (!roomId) return
      const roomAssetIds = new Set(
        FURNITURE_ASSETS.filter((a) => a.roomId === roomId).map(
          (a) => a.furnitureId || a.id,
        ),
      )
      pushHistory(dataRef.current)
      setValidationError(null)
      setData((prev) => {
        const nextOverrides = { ...prev.overrides }
        for (const id of roomAssetIds) delete nextOverrides[id]
        const next = {
          overrides: nextOverrides,
          removedIds: prev.removedIds.filter((id) => !roomAssetIds.has(id)),
        }
        writeStoredArrangements(layoutId, next)
        return next
      })
    },
    [layoutId, pushHistory],
  )

  const previewReplacement = useCallback((furnitureId, replacementAsset) => {
    if (!furnitureId || !replacementAsset) return
    setPendingReplacement({
      furnitureId,
      originalSlug:
        dataRef.current.overrides[furnitureId]?.productSlug ||
        getFurnitureAssetById(furnitureId)?.productSlug,
      replacementAsset,
    })
  }, [])

  const confirmReplacement = useCallback(() => {
    if (!pendingReplacement) return
    const { furnitureId, replacementAsset } = pendingReplacement
    const baseAsset = getFurnitureAssetById(furnitureId)
    if (!baseAsset) {
      setPendingReplacement(null)
      return
    }
    pushHistory(dataRef.current)
    setData((prev) => {
      const cur = prev.overrides[furnitureId]
      const next = {
        ...prev,
        overrides: {
          ...prev.overrides,
          [furnitureId]: {
            furnitureId,
            roomId: baseAsset.roomId,
            productSlug: replacementAsset.productSlug,
            position: cur?.position || baseAsset.position,
            rotationY: cur?.rotationY ?? baseAsset.rotation?.[1] ?? 0,
            scale: cur?.scale || baseAsset.scale || [1, 1, 1],
            variant: '',
            status: 'confirmed',
          },
        },
      }
      writeStoredArrangements(layoutId, next)
      return next
    })
    setPendingReplacement(null)
    setSavedNoticeTick((n) => n + 1)
  }, [layoutId, pendingReplacement, pushHistory])

  const cancelReplacement = useCallback(() => {
    setPendingReplacement(null)
  }, [])

  return useMemo(
    () => ({
      data,
      removedIds: data.removedIds,
      overrides: data.overrides,
      isArrangeMode,
      setIsArrangeMode,
      validationError,
      pendingReplacement,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      savedNoticeTick,
      getEffectiveTransform,
      moveItem,
      nudgeItem,
      rotateItem,
      revertToLastValid,
      resetItem,
      removeItem,
      confirmPlacement,
      saveArrangement,
      undo,
      redo,
      resetRoom,
      previewReplacement,
      confirmReplacement,
      cancelReplacement,
    }),
    [
      data,
      isArrangeMode,
      validationError,
      pendingReplacement,
      past.length,
      future.length,
      savedNoticeTick,
      getEffectiveTransform,
      moveItem,
      nudgeItem,
      rotateItem,
      revertToLastValid,
      resetItem,
      removeItem,
      confirmPlacement,
      saveArrangement,
      undo,
      redo,
      resetRoom,
      previewReplacement,
      confirmReplacement,
      cancelReplacement,
    ],
  )
}
