import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import {
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Compass,
  DoorOpen,
  Eye,
  Footprints,
  Gauge,
  Home,
  Move,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sofa,
  X,
} from 'lucide-react'
import { buildUnfurnishedHomeSceneSpec } from '../../constants/homeEnvironmentConfig'
import {
  buildRoomColliders,
  clampFurniturePosition,
  getFrontStandPosition,
  resolveAvatarCollisions,
  resolveSafeSpawn,
  AVATAR_RADIUS,
} from '../../constants/roomCollision'
import {
  computeRoomDoorPortals,
  findNearestInteractable,
  getSpawnPoseForRoomEntry,
} from '../../constants/roomDoors'
import {
  ENV_FURNITURE_STORAGE_KEY,
  getSlotKey,
  getStarterFurnitureForRoom,
} from '../../constants/roomStarterFurniture'
import { useDeviceQuality } from '../../hooks/useDeviceQuality'
import { isWebGLAvailable } from '../../utils/webglSupport'
import {
  ExploreHomeFallback,
  SceneErrorBoundary,
} from '../ExploreHomeErrorBoundary'
import { ExploreHomeLoader } from '../ExploreHomeLoader'
import { EnvironmentFurniturePanel } from './EnvironmentFurniturePanel'
import { UnfurnishedEnvironmentScene } from './UnfurnishedEnvironmentScene'

function loadFurnitureOverrides() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.sessionStorage.getItem(ENV_FURNITURE_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/**
 * Full-viewport Step 4 Realistic 3D Home / Individual Space Environment viewer.
 * Inside a room, the visitor directly drives the 3D human with WASD/Arrows,
 * cursor click-to-walk, or the touch/mouse steering pad, orbits smoothly with
 * cursor drag, swings connecting doors open to walk between rooms, and uses
 * nearby beds, sofas, chairs, and openable cabinets via proximity prompts (`E`).
 */
export function UnfurnishedEnvironmentView({
  experienceType,
  homeType = null,
  layoutId = null,
  optionalRooms = [],
  spaceVariant = null,
  customSpaceName = '',
  roomDimensions = {},
  onBackToConfig,
}) {
  const { qualityPreset, cycleQuality } = useDeviceQuality()
  const [webglSupported, setWebglSupported] = useState(true)
  const [contextLost, setContextLost] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  const spec = useMemo(
    () =>
      buildUnfurnishedHomeSceneSpec({
        experienceType,
        homeType,
        layoutId,
        optionalRooms,
        spaceVariant,
        customSpaceName,
        roomDimensions,
      }),
    [experienceType, homeType, layoutId, optionalRooms, spaceVariant, customSpaceName, roomDimensions],
  )

  const mainEntryRoom = useMemo(
    () =>
      spec.rooms.find((r) => r.hasMainEntrance) ||
      spec.rooms.find((r) => r.roomType === 'living-room') ||
      spec.rooms[0] ||
      null,
    [spec.rooms],
  )

  const [viewMode, setViewMode] = useState('overview')
  const [activeRoomId, setActiveRoomId] = useState(mainEntryRoom?.roomId || null)
  const [showFurniture, setShowFurniture] = useState(true)
  const [furnitureOverrides, setFurnitureOverrides] = useState(loadFurnitureOverrides)
  const [openSlotKeys, setOpenSlotKeys] = useState({})
  const [openDoorId, setOpenDoorId] = useState(null)
  const [nearestAction, setNearestAction] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [hoveredSlotKey, setHoveredSlotKey] = useState(null)
  const [movingSlotKey, setMovingSlotKey] = useState(null)
  const [movePreviewPos, setMovePreviewPos] = useState(null)

  const [avatarState, setAvatarState] = useState(() => {
    const spawn = getSpawnPoseForRoomEntry(mainEntryRoom, null)
    return {
      spawnPos: spawn.position,
      spawnFacingY: spawn.facingY,
      targetPos: null,
      targetSeq: 0,
      pose: 'stand',
      slotKey: null,
      facingY: spawn.facingY,
      seatHeight: 0.44,
      bedHeight: 0.48,
    }
  })

  // Mutable live refs (zero per-frame React re-renders)
  const steerInputRef = useRef({ forward: 0, right: 0, sprint: false })
  const keyStateRef = useRef({ w: false, a: false, s: false, d: false, shift: false })
  const padStateRef = useRef({ forward: 0, right: 0 })
  const avatarPosRef = useRef({ x: 0, y: 0, z: 0.9, facingY: Math.PI })
  const pendingDoorRef = useRef(null)
  const doorTimerRef = useRef(null)
  const lastNearestIdRef = useRef('')

  const activeRoom = useMemo(
    () => spec.rooms.find((r) => r.roomId === activeRoomId) || null,
    [activeRoomId, spec.rooms],
  )
  const activeDoorPortals = useMemo(
    () => computeRoomDoorPortals(activeRoom),
    [activeRoom],
  )
  const activeStarterSlots = useMemo(
    () => getStarterFurnitureForRoom(activeRoom),
    [activeRoom],
  )
  const activeRoomBounds = useMemo(() => {
    if (!activeRoom) return null
    return {
      minX: -activeRoom.width / 2 + 0.42,
      maxX: activeRoom.width / 2 - 0.42,
      minZ: -activeRoom.depth / 2 + 0.42,
      maxZ: activeRoom.depth / 2 - 0.42,
    }
  }, [activeRoom])
  const activeColliders = useMemo(
    () =>
      buildRoomColliders({
        room: activeRoom,
        starterSlots: activeStarterSlots,
        furnitureOverrides,
        showFurniture,
      }),
    [activeRoom, activeStarterSlots, furnitureOverrides, showFurniture],
  )

  const syncSteerInput = useCallback(() => {
    const ks = keyStateRef.current
    const kbFwd = (ks.w ? 1 : 0) - (ks.s ? 1 : 0)
    const kbRight = (ks.d ? 1 : 0) - (ks.a ? 1 : 0)
    steerInputRef.current.forward = kbFwd !== 0 ? kbFwd : padStateRef.current.forward
    steerInputRef.current.right = kbRight !== 0 ? kbRight : padStateRef.current.right
    steerInputRef.current.sprint = Boolean(ks.shift)
  }, [])

  const clearDoorTransition = useCallback(() => {
    if (doorTimerRef.current) {
      window.clearTimeout(doorTimerRef.current)
      doorTimerRef.current = null
    }
    pendingDoorRef.current = null
    setOpenDoorId(null)
  }, [])

  useEffect(() => {
    return () => {
      if (doorTimerRef.current) {
        window.clearTimeout(doorTimerRef.current)
      }
    }
  }, [])

  const enterRoom = useCallback(
    (roomId, fromRoomId = null) => {
      const target = spec.rooms.find((r) => r.roomId === roomId)
      if (!target) return
      clearDoorTransition()
      const spawn = getSpawnPoseForRoomEntry(target, fromRoomId)
      const targetSlots = getStarterFurnitureForRoom(target)
      const targetBounds = {
        minX: -target.width / 2 + 0.42,
        maxX: target.width / 2 - 0.42,
        minZ: -target.depth / 2 + 0.42,
        maxZ: target.depth / 2 - 0.42,
      }
      const targetColliders = buildRoomColliders({
        room: target,
        starterSlots: targetSlots,
        furnitureOverrides,
        showFurniture,
      })
      const safeSpawnPos = resolveSafeSpawn(spawn.position, targetColliders, targetBounds)
      avatarPosRef.current = {
        x: safeSpawnPos[0],
        y: 0,
        z: safeSpawnPos[2],
        facingY: spawn.facingY,
      }
      lastNearestIdRef.current = ''
      setNearestAction(null)
      setSelectedSlot(null)
      setMovingSlotKey(null)
      setMovePreviewPos(null)
      setActiveRoomId(roomId)
      setViewMode('room')
      setAvatarState((prev) => ({
        spawnPos: safeSpawnPos,
        spawnFacingY: spawn.facingY,
        targetPos: null,
        targetSeq: prev.targetSeq + 1,
        pose: 'stand',
        slotKey: null,
        facingY: spawn.facingY,
        seatHeight: 0.44,
        bedHeight: 0.48,
      }))
    },
    [clearDoorTransition, furnitureOverrides, showFurniture, spec.rooms],
  )

  const evaluateProximity = useCallback(
    (x, z) => {
      if (viewMode !== 'room' || !activeRoom || !showFurniture) {
        if (lastNearestIdRef.current !== '') {
          lastNearestIdRef.current = ''
          setNearestAction(null)
        }
        return
      }
      const next = findNearestInteractable({
        avatarX: x,
        avatarZ: z,
        room: activeRoom,
        doorPortals: activeDoorPortals,
        starterSlots: activeStarterSlots,
        furnitureOverrides,
        openSlotKeys,
        activePose: avatarState.pose,
        activeAvatarSlotKey: avatarState.slotKey,
      })
      const sig = next ? `${next.kind}:${next.id}:${next.label}` : ''
      if (sig !== lastNearestIdRef.current) {
        lastNearestIdRef.current = sig
        setNearestAction(next)
      }
    },
    [
      activeDoorPortals,
      activeRoom,
      activeStarterSlots,
      avatarState.pose,
      avatarState.slotKey,
      furnitureOverrides,
      openSlotKeys,
      showFurniture,
      viewMode,
    ],
  )

  // Re-evaluate proximity when open states, overrides, pose, or active room change
  useEffect(() => {
    evaluateProximity(avatarPosRef.current.x, avatarPosRef.current.z)
  }, [evaluateProximity])

  // Trigger real hinged door swing open -> walk through into target room
  const openDoorAndEnter = useCallback(
    (portal) => {
      if (!portal || openDoorId) return
      const curRoomId = activeRoomId
      setSelectedSlot(null)
      setOpenDoorId(portal.targetRoomId)
      setAvatarState((prev) => ({
        ...prev,
        pose: 'reach',
        slotKey: null,
        targetPos: portal.standPoint,
        targetSeq: prev.targetSeq + 1,
        facingY: portal.facingDoorY,
      }))
      doorTimerRef.current = window.setTimeout(() => {
        enterRoom(portal.targetRoomId, curRoomId)
      }, 680)
    },
    [activeRoomId, enterRoom, openDoorId],
  )

  const handleDoorClick = useCallback(
    (portal) => {
      if (!portal || openDoorId) return
      const dist = Math.hypot(
        avatarPosRef.current.x - portal.position[0],
        avatarPosRef.current.z - portal.position[2],
      )
      if (dist <= 2.05) {
        openDoorAndEnter(portal)
        return
      }
      // Walk human right up to the doorway first, then open it on arrival
      pendingDoorRef.current = portal
      setSelectedSlot(null)
      setAvatarState((prev) => ({
        ...prev,
        pose: 'stand',
        slotKey: null,
        targetPos: portal.standPoint,
        targetSeq: prev.targetSeq + 1,
        facingY: portal.facingDoorY,
      }))
    },
    [openDoorAndEnter, openDoorId],
  )

  const handleFloorClick = useCallback(
    (localPoint) => {
      if (!localPoint || openDoorId) return
      pendingDoorRef.current = null
      setAvatarState((prev) => ({
        ...prev,
        pose: 'stand',
        slotKey: null,
        targetPos: [localPoint[0], 0, localPoint[2]],
        targetSeq: prev.targetSeq + 1,
      }))
    },
    [openDoorId],
  )

  const handleManualMove = useCallback(() => {
    pendingDoorRef.current = null
    setAvatarState((prev) =>
      prev.pose === 'stand' && !prev.slotKey
        ? prev
        : { ...prev, pose: 'stand', slotKey: null },
    )
  }, [])

  const handleTargetReached = useCallback(() => {
    if (pendingDoorRef.current) {
      const portal = pendingDoorRef.current
      pendingDoorRef.current = null
      openDoorAndEnter(portal)
    }
  }, [openDoorAndEnter])

  const handleToggleSlotOpen = useCallback(
    (slotKey, slotInfo = null) => {
      const nextOpen = !openSlotKeys[slotKey]
      setOpenSlotKeys((prev) => ({ ...prev, [slotKey]: nextOpen }))
      const info = slotInfo || selectedSlot
      if (info && info.slotKey === slotKey && info.localPosition) {
        const rot = info.rotationY || 0
        const safeStand = getFrontStandPosition({
          position: info.localPosition,
          rotationY: rot,
          slug: info.activeSlug || info.defaultSlug,
          scale: info.scale || 1,
          extraClearance: nextOpen ? 0.24 : 0.18,
          colliders: activeColliders,
          roomBounds: activeRoomBounds,
        })
        const faceY = Math.atan2(
          info.localPosition[0] - safeStand[0],
          info.localPosition[2] - safeStand[2],
        )
        setAvatarState((prev) => ({
          ...prev,
          pose: nextOpen ? 'reach' : 'stand',
          slotKey,
          targetPos: safeStand,
          targetSeq: prev.targetSeq + 1,
          facingY: faceY,
        }))
      }
    },
    [activeColliders, activeRoomBounds, openSlotKeys, selectedSlot],
  )

  const handleAvatarAction = useCallback(
    (slotInfo, actionPose) => {
      if (!slotInfo?.localPosition) return
      pendingDoorRef.current = null
      const [px, , pz] = slotInfo.localPosition
      const rot = slotInfo.rotationY || 0
      if (actionPose === 'stand') {
        const safeStand = getFrontStandPosition({
          position: slotInfo.localPosition,
          rotationY: rot,
          slug: slotInfo.activeSlug || slotInfo.defaultSlug,
          scale: slotInfo.scale || 1,
          extraClearance: 0.24,
          colliders: activeColliders,
          roomBounds: activeRoomBounds,
        })
        setAvatarState((prev) => ({
          ...prev,
          pose: 'stand',
          slotKey: null,
          targetPos: safeStand,
          targetSeq: prev.targetSeq + 1,
          facingY: Math.atan2(px - safeStand[0], pz - safeStand[2]),
        }))
        return
      }
      if (actionPose === 'lie') {
        setAvatarState((prev) => ({
          ...prev,
          pose: 'lie',
          slotKey: slotInfo.slotKey,
          targetPos: [px, 0, pz + 0.05],
          targetSeq: prev.targetSeq + 1,
          facingY: rot,
          bedHeight: 0.44 * (slotInfo.scale || 1),
        }))
        return
      }
      if (actionPose === 'sit') {
        setAvatarState((prev) => ({
          ...prev,
          pose: 'sit',
          slotKey: slotInfo.slotKey,
          targetPos: [px + Math.sin(rot) * 0.16, 0, pz + Math.cos(rot) * 0.16],
          targetSeq: prev.targetSeq + 1,
          facingY: rot,
          seatHeight: 0.44 * (slotInfo.scale || 1),
        }))
        return
      }
      const safeWalk = getFrontStandPosition({
        position: slotInfo.localPosition,
        rotationY: rot,
        slug: slotInfo.activeSlug || slotInfo.defaultSlug,
        scale: slotInfo.scale || 1,
        extraClearance: 0.22,
        colliders: activeColliders,
        roomBounds: activeRoomBounds,
      })
      setAvatarState((prev) => ({
        ...prev,
        pose: 'stand',
        slotKey: slotInfo.slotKey,
        targetPos: safeWalk,
        targetSeq: prev.targetSeq + 1,
        facingY: Math.atan2(px - safeWalk[0], pz - safeWalk[2]),
      }))
    },
    [activeColliders, activeRoomBounds],
  )

  const buildSlotInfo = useCallback(
    (slot) => {
      if (!slot || !activeRoom) return null
      const slotKey = getSlotKey(activeRoom.roomId, slot.slotId)
      const override = furnitureOverrides[slotKey] || null
      const effPos = Array.isArray(override?.position) ? override.position : slot.position
      const effRot =
        typeof override?.rotationY === 'number' ? override.rotationY : slot.rotationY
      return {
        slotKey,
        slotId: slot.slotId,
        slotRole: slot.slotRole,
        label: slot.label,
        defaultSlug: slot.defaultSlug,
        activeSlug: override?.slug || slot.defaultSlug,
        activeColor: override?.color || '',
        localPosition: effPos,
        rotationY: effRot,
        scale: slot.scale,
        roomId: activeRoom.roomId,
        roomName: activeRoom.roomName,
      }
    },
    [activeRoom, furnitureOverrides],
  )

  const handleTriggerNearestAction = useCallback(() => {
    if (!nearestAction || openDoorId) return
    if (nearestAction.kind === 'door') {
      openDoorAndEnter(nearestAction.portal)
      return
    }
    const info = buildSlotInfo(nearestAction.slot)
    if (!info) return
    if (nearestAction.actionType === 'toggle-open') {
      handleToggleSlotOpen(info.slotKey, info)
    } else if (nearestAction.actionType === 'lie') {
      handleAvatarAction(info, 'lie')
    } else if (nearestAction.actionType === 'sit') {
      handleAvatarAction(info, 'sit')
    } else if (nearestAction.actionType === 'stand') {
      handleAvatarAction(info, 'stand')
    } else {
      setSelectedSlot(info)
    }
  }, [
    buildSlotInfo,
    handleAvatarAction,
    handleToggleSlotOpen,
    nearestAction,
    openDoorAndEnter,
    openDoorId,
  ])

  // Keyboard controls inside room walk mode (WASD / Arrows / Shift / E / Space)
  useEffect(() => {
    if (viewMode !== 'room') {
      keyStateRef.current = { w: false, a: false, s: false, d: false, shift: false }
      padStateRef.current = { forward: 0, right: 0 }
      syncSteerInput()
      return undefined
    }

    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return

      const code = e.code
      if (code === 'KeyW' || code === 'ArrowUp') keyStateRef.current.w = true
      if (code === 'KeyS' || code === 'ArrowDown') keyStateRef.current.s = true
      if (code === 'KeyA' || code === 'ArrowLeft') keyStateRef.current.a = true
      if (code === 'KeyD' || code === 'ArrowRight') keyStateRef.current.d = true
      if (code === 'ShiftLeft' || code === 'ShiftRight') keyStateRef.current.shift = true
      if (code === 'KeyE' || code === 'Space') {
        if (nearestAction) {
          e.preventDefault()
          handleTriggerNearestAction()
        }
      }
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault()
      }
      syncSteerInput()
    }

    const onKeyUp = (e) => {
      const code = e.code
      if (code === 'KeyW' || code === 'ArrowUp') keyStateRef.current.w = false
      if (code === 'KeyS' || code === 'ArrowDown') keyStateRef.current.s = false
      if (code === 'KeyA' || code === 'ArrowLeft') keyStateRef.current.a = false
      if (code === 'KeyD' || code === 'ArrowRight') keyStateRef.current.d = false
      if (code === 'ShiftLeft' || code === 'ShiftRight') keyStateRef.current.shift = false
      syncSteerInput()
    }

    const onBlur = () => {
      keyStateRef.current = { w: false, a: false, s: false, d: false, shift: false }
      padStateRef.current = { forward: 0, right: 0 }
      syncSteerInput()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [handleTriggerNearestAction, nearestAction, syncSteerInput, viewMode])

  const setPadDir = useCallback(
    (forward, right) => {
      padStateRef.current = { forward, right }
      syncSteerInput()
    },
    [syncSteerInput],
  )

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        ENV_FURNITURE_STORAGE_KEY,
        JSON.stringify(furnitureOverrides),
      )
    } catch {
      // Ignore storage errors
    }
  }, [furnitureOverrides])

  const handleSelectFurnitureSlot = useCallback(
    (slotInfo) => {
      setSelectedSlot(slotInfo)
      if (slotInfo?.roomId && (viewMode !== 'room' || activeRoomId !== slotInfo.roomId)) {
        enterRoom(slotInfo.roomId, null)
        return
      }
      if (slotInfo?.localPosition && avatarState.pose === 'stand') {
        const safeStand = getFrontStandPosition({
          position: slotInfo.localPosition,
          rotationY: slotInfo.rotationY || 0,
          slug: slotInfo.activeSlug || slotInfo.defaultSlug,
          scale: slotInfo.scale || 1,
          extraClearance: 0.22,
          colliders: activeColliders,
          roomBounds: activeRoomBounds,
        })
        setAvatarState((prev) => ({
          ...prev,
          pose: 'stand',
          slotKey: slotInfo.slotKey,
          targetPos: safeStand,
          targetSeq: prev.targetSeq + 1,
          facingY: Math.atan2(
            slotInfo.localPosition[0] - safeStand[0],
            slotInfo.localPosition[2] - safeStand[2],
          ),
        }))
      }
    },
    [activeColliders, activeRoomBounds, activeRoomId, avatarState.pose, enterRoom, viewMode],
  )

  const handleSwapProduct = useCallback((slotKey, nextSlug, defaultColor = '') => {
    setFurnitureOverrides((prev) => ({
      ...prev,
      [slotKey]: {
        ...(prev[slotKey] || {}),
        slug: nextSlug,
        color: defaultColor,
      },
    }))
    setSelectedSlot((prev) =>
      prev && prev.slotKey === slotKey
        ? { ...prev, activeSlug: nextSlug, activeColor: defaultColor }
        : prev,
    )
  }, [])

  const handleChangeColor = useCallback(
    (slotKey, colorName) => {
      setFurnitureOverrides((prev) => ({
        ...prev,
        [slotKey]: {
          ...(prev[slotKey] || {}),
          slug: prev[slotKey]?.slug || selectedSlot?.activeSlug || '',
          color: colorName,
        },
      }))
      setSelectedSlot((prev) =>
        prev && prev.slotKey === slotKey ? { ...prev, activeColor: colorName } : prev,
      )
    },
    [selectedSlot],
  )

  const handleToggleMove = useCallback(
    (slotKey) => {
      setMovingSlotKey((prev) => {
        if (prev === slotKey) {
          setMovePreviewPos(null)
          return null
        }
        const slot = activeStarterSlots.find(
          (s) => getSlotKey(activeRoom?.roomId, s.slotId) === slotKey,
        )
        const ov = furnitureOverrides[slotKey]
        const startPos = Array.isArray(ov?.position) ? ov.position : slot?.position || [0, 0, 0]
        setMovePreviewPos([...startPos])
        return slotKey
      })
    },
    [activeRoom?.roomId, activeStarterSlots, furnitureOverrides],
  )

  const handleMovePreview = useCallback((lx, lz) => {
    setMovePreviewPos([lx, 0, lz])
  }, [])

  const handleCommitMove = useCallback(
    (lx, lz) => {
      if (!movingSlotKey || !activeRoom) return
      const slot = activeStarterSlots.find(
        (s) => getSlotKey(activeRoom.roomId, s.slotId) === movingSlotKey,
      )
      if (!slot) {
        setMovingSlotKey(null)
        setMovePreviewPos(null)
        return
      }
      const ov = furnitureOverrides[movingSlotKey] || {}
      const activeSlug = ov.slug || slot.defaultSlug
      const effRot = typeof ov.rotationY === 'number' ? ov.rotationY : slot.rotationY || 0
      const clampedPos = clampFurniturePosition(lx, lz, activeSlug, slot.scale, effRot, activeRoom)
      const nextOverrides = {
        ...furnitureOverrides,
        [movingSlotKey]: {
          ...ov,
          position: clampedPos,
          rotationY: effRot,
        },
      }
      setFurnitureOverrides(nextOverrides)
      setSelectedSlot((prev) =>
        prev && prev.slotKey === movingSlotKey
          ? { ...prev, localPosition: clampedPos, rotationY: effRot }
          : prev,
      )
      // Gently nudge human out if a sofa/table was just placed on top of them
      const nextColliders = buildRoomColliders({
        room: activeRoom,
        starterSlots: activeStarterSlots,
        furnitureOverrides: nextOverrides,
        showFurniture,
      })
      const nudged = resolveAvatarCollisions(
        avatarPosRef.current.x,
        avatarPosRef.current.z,
        nextColliders,
        activeRoomBounds,
        AVATAR_RADIUS,
      )
      if (nudged.hit || (avatarState.slotKey === movingSlotKey && avatarState.pose !== 'stand')) {
        setAvatarState((prev) => ({
          ...prev,
          pose: 'stand',
          slotKey: null,
          targetPos: [nudged.x, 0, nudged.z],
          targetSeq: prev.targetSeq + 1,
        }))
      }
      setMovingSlotKey(null)
      setMovePreviewPos(null)
    },
    [
      activeRoom,
      activeRoomBounds,
      activeStarterSlots,
      avatarState.pose,
      avatarState.slotKey,
      furnitureOverrides,
      movingSlotKey,
      showFurniture,
    ],
  )

  const handleRotateSlot = useCallback(
    (slotKey, deltaRad) => {
      if (!activeRoom) return
      const slot = activeStarterSlots.find(
        (s) => getSlotKey(activeRoom.roomId, s.slotId) === slotKey,
      )
      if (!slot) return
      const ov = furnitureOverrides[slotKey] || {}
      const activeSlug = ov.slug || slot.defaultSlug
      const basePos =
        movingSlotKey === slotKey && Array.isArray(movePreviewPos)
          ? movePreviewPos
          : Array.isArray(ov.position)
            ? ov.position
            : slot.position
      const curRot = typeof ov.rotationY === 'number' ? ov.rotationY : slot.rotationY || 0
      const nextRot = curRot + deltaRad
      const clampedPos = clampFurniturePosition(
        basePos[0],
        basePos[2],
        activeSlug,
        slot.scale,
        nextRot,
        activeRoom,
      )
      setFurnitureOverrides((prev) => ({
        ...prev,
        [slotKey]: {
          ...(prev[slotKey] || {}),
          position: clampedPos,
          rotationY: nextRot,
        },
      }))
      if (movingSlotKey === slotKey) {
        setMovePreviewPos(clampedPos)
      }
      setSelectedSlot((prev) =>
        prev && prev.slotKey === slotKey
          ? { ...prev, localPosition: clampedPos, rotationY: nextRot }
          : prev,
      )
    },
    [activeRoom, activeStarterSlots, furnitureOverrides, movePreviewPos, movingSlotKey],
  )

  const handleResetSlot = useCallback(
    (slotKey) => {
      setMovingSlotKey((prev) => (prev === slotKey ? null : prev))
      setMovePreviewPos(null)
      setFurnitureOverrides((prev) => {
        const copy = { ...prev }
        delete copy[slotKey]
        return copy
      })
      const slot = activeStarterSlots.find(
        (s) => getSlotKey(activeRoom?.roomId, s.slotId) === slotKey,
      )
      setSelectedSlot((prev) =>
        prev && prev.slotKey === slotKey
          ? {
              ...prev,
              activeSlug: prev.defaultSlug,
              activeColor: '',
              localPosition: slot ? slot.position : prev.localPosition,
              rotationY: slot ? slot.rotationY : prev.rotationY,
            }
          : prev,
      )
    },
    [activeRoom?.roomId, activeStarterSlots],
  )

  // Q / R / Escape shortcuts while moving furniture on the floor
  useEffect(() => {
    if (!movingSlotKey) return undefined
    const onMoveKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (e.code === 'Escape') {
        setMovingSlotKey(null)
        setMovePreviewPos(null)
      } else if (e.code === 'KeyQ') {
        e.preventDefault()
        handleRotateSlot(movingSlotKey, -Math.PI / 4)
      } else if (e.code === 'KeyR') {
        e.preventDefault()
        handleRotateSlot(movingSlotKey, Math.PI / 4)
      }
    }
    window.addEventListener('keydown', onMoveKey)
    return () => window.removeEventListener('keydown', onMoveKey)
  }, [handleRotateSlot, movingSlotKey])

  useEffect(() => {
    setWebglSupported(isWebGLAvailable())
  }, [])

  const handleRetry = useCallback(() => {
    setContextLost(false)
    setIsReady(false)
    setWebglSupported(isWebGLAvailable())
    setRetryKey((n) => n + 1)
  }, [])

  if (!spec || spec.rooms.length === 0) {
    return (
      <ExploreHomeFallback
        title="Room Configuration Missing"
        message="Please return to the previous step to select a home layout or room."
        onRetry={onBackToConfig}
      />
    )
  }

  if (!webglSupported) {
    return (
      <ExploreHomeFallback
        title="WebGL Not Supported"
        message="Your device or browser does not support WebGL required for the 3D environment preview."
      />
    )
  }

  if (contextLost) {
    return (
      <ExploreHomeFallback
        title="3D Preview Interrupted"
        message="The graphics context was paused. Retry to reload your home environment."
        onRetry={handleRetry}
      />
    )
  }

  const initialPos = spec.cameras.overview.position

  const PromptIcon =
    nearestAction?.kind === 'door'
      ? DoorOpen
      : nearestAction?.actionType === 'lie'
        ? BedDouble
        : nearestAction?.actionType === 'sit'
          ? Armchair
          : nearestAction?.actionType === 'toggle-open'
            ? DoorOpen
            : nearestAction?.actionType === 'stand'
              ? Footprints
              : SlidersHorizontal

  return (
    <main className="explore-home-stage relative h-[100dvh] w-full overflow-hidden bg-[#E9E1D4]">
      <SceneErrorBoundary onRetry={handleRetry}>
        <Canvas
          key={`${retryKey}-${qualityPreset.id}`}
          shadows
          dpr={qualityPreset.dpr}
          camera={{ position: initialPos, fov: 44, near: 0.2, far: 180 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              setContextLost(true)
            })
            requestAnimationFrame(() => setIsReady(true))
          }}
        >
          <Suspense fallback={null}>
            <UnfurnishedEnvironmentScene
              spec={spec}
              viewMode={viewMode}
              activeRoomId={activeRoomId}
              showFurniture={showFurniture}
              furnitureOverrides={furnitureOverrides}
              openSlotKeys={openSlotKeys}
              avatarState={avatarState}
              avatarPosRef={avatarPosRef}
              steerInputRef={steerInputRef}
              openDoorId={openDoorId}
              nearDoorId={
                nearestAction?.kind === 'door' ? nearestAction.portal.targetRoomId : null
              }
              movingSlotKey={movingSlotKey}
              movePreviewPos={movePreviewPos}
              selectedSlotKey={selectedSlot?.slotKey || null}
              hoveredSlotKey={hoveredSlotKey}
              shadowMapSize={qualityPreset.shadowMapSize}
              envResolution={qualityPreset.envResolution}
              onSelectRoom={(rid) => enterRoom(rid, null)}
              onFloorClick={handleFloorClick}
              onMovePreview={handleMovePreview}
              onCommitMove={handleCommitMove}
              onDoorClick={handleDoorClick}
              onAvatarStep={evaluateProximity}
              onManualMove={handleManualMove}
              onTargetReached={handleTargetReached}
              onSelectFurnitureSlot={handleSelectFurnitureSlot}
              onToggleSlotOpen={handleToggleSlotOpen}
              onHoverFurnitureSlot={setHoveredSlotKey}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* Minimal Top HUD */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
        <div className="pointer-events-auto border border-charcoal/14 bg-cream/92 px-4 py-3 backdrop-blur-sm sm:px-5">
          <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.22em] text-walnut">
            AUREVA &bull; {viewMode === 'room' && activeRoom ? activeRoom.roomName : '3D Home Preview'}
          </p>
          <h1 className="mt-0.5 font-serif text-[1.35rem] font-normal text-charcoal sm:text-[1.6rem]">
            {spec.title}
          </h1>
          <p className="font-sans text-[11px] text-charcoal/64">
            {viewMode === 'room' && activeRoom
              ? `Walk Mode • Inside ${activeRoom.roomName}`
              : spec.subtitle}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowFurniture((prev) => {
                const next = !prev
                if (!next) setSelectedSlot(null)
                return next
              })
            }}
            aria-pressed={showFurniture}
            className={`inline-flex h-10 cursor-pointer items-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
              showFurniture
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/18 bg-cream/92 text-charcoal hover:border-deep-walnut'
            }`}
          >
            <Sofa className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">
              {showFurniture ? 'Furnished' : 'Empty Room'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsReady(false)
              cycleQuality()
            }}
            className="hidden h-10 cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-cream/92 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal backdrop-blur-sm hover:border-deep-walnut sm:inline-flex"
          >
            <Gauge className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
            <span>{qualityPreset.shortLabel}</span>
          </button>

          <button
            type="button"
            onClick={onBackToConfig}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-cream/92 px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal backdrop-blur-sm hover:border-deep-walnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Edit Configuration</span>
            <span className="sm:hidden">Back</span>
          </button>

          <Link
            to="/"
            className="inline-flex h-10 items-center bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-deep-walnut"
          >
            Exit
          </Link>
        </div>
      </div>

      {/* Active Furniture Move Mode Banner */}
      {movingSlotKey && selectedSlot && (
        <div className="pointer-events-auto fixed left-1/2 top-5 z-30 flex -translate-x-1/2 flex-wrap items-center gap-2 border border-walnut bg-charcoal/96 px-4 py-2.5 text-cream shadow-[0_14px_34px_rgba(41,37,31,0.34)] backdrop-blur-md">
          <Move className="h-4 w-4 text-soft-beige" strokeWidth={1.6} />
          <span className="font-sans text-[11px] font-medium tracking-[0.06em]">
            Moving <strong>{selectedSlot.label}</strong> &bull; Move cursor &amp; click floor to place
          </span>
          <button
            type="button"
            onClick={() => handleRotateSlot(movingSlotKey, -Math.PI / 4)}
            title="Rotate -45° (Q)"
            className="inline-flex h-7 cursor-pointer items-center gap-1 border border-cream/30 px-2 font-sans text-[10px] hover:bg-deep-walnut"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
            <span>Q</span>
          </button>
          <button
            type="button"
            onClick={() => handleRotateSlot(movingSlotKey, Math.PI / 4)}
            title="Rotate +45° (R)"
            className="inline-flex h-7 cursor-pointer items-center gap-1 border border-cream/30 px-2 font-sans text-[10px] hover:bg-deep-walnut"
          >
            <RotateCw className="h-3 w-3" strokeWidth={1.6} />
            <span>R</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMovingSlotKey(null)
              setMovePreviewPos(null)
            }}
            aria-label="Cancel moving furniture"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-cream/30 hover:bg-deep-walnut"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      )}

      {/* Interactive Swap, Move & Color Customization Drawer */}
      <div className="pointer-events-none fixed bottom-24 right-4 top-24 z-30 flex items-center justify-end sm:right-6">
        <EnvironmentFurniturePanel
          selection={selectedSlot}
          isOpen={Boolean(selectedSlot && openSlotKeys[selectedSlot.slotKey])}
          isMoving={Boolean(selectedSlot && movingSlotKey === selectedSlot.slotKey)}
          hasCustomTransform={Boolean(
            selectedSlot &&
              (Array.isArray(furnitureOverrides[selectedSlot.slotKey]?.position) ||
                typeof furnitureOverrides[selectedSlot.slotKey]?.rotationY === 'number'),
          )}
          avatarPose={avatarState.pose}
          activeAvatarSlotKey={avatarState.slotKey}
          onToggleOpen={(slotKey) => handleToggleSlotOpen(slotKey, selectedSlot)}
          onToggleMove={handleToggleMove}
          onRotateSlot={handleRotateSlot}
          onAvatarAction={handleAvatarAction}
          onSwapProduct={handleSwapProduct}
          onChangeColor={handleChangeColor}
          onResetSlot={handleResetSlot}
          onClose={() => {
            setMovingSlotKey(null)
            setMovePreviewPos(null)
            setSelectedSlot(null)
          }}
        />
      </div>

      {/* Cursor / Touch Steering Pad (Bottom-Left inside Room Walk Mode) */}
      {viewMode === 'room' && (
        <div
          className="pointer-events-auto fixed bottom-24 left-4 z-20 flex flex-col items-center gap-1 border border-charcoal/16 bg-cream/88 p-2 shadow-md backdrop-blur-sm sm:bottom-24 sm:left-6"
          aria-label="Walk Controls"
        >
          <button
            type="button"
            aria-label="Walk Forward"
            onPointerDown={() => setPadDir(1, 0)}
            onPointerUp={() => setPadDir(0, 0)}
            onPointerLeave={() => setPadDir(0, 0)}
            onPointerCancel={() => setPadDir(0, 0)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal active:bg-deep-walnut active:text-cream"
          >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.7} />
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Walk Left"
              onPointerDown={() => setPadDir(0, -1)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal active:bg-deep-walnut active:text-cream"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              aria-label="Interact"
              disabled={!nearestAction}
              onClick={handleTriggerNearestAction}
              title={nearestAction ? nearestAction.label : 'Walk near a door or furniture'}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center border font-sans text-[10px] font-semibold transition-colors ${
                nearestAction
                  ? 'border-deep-walnut bg-deep-walnut text-cream hover:bg-charcoal'
                  : 'border-charcoal/12 bg-cream text-charcoal/35 cursor-not-allowed'
              }`}
            >
              E
            </button>
            <button
              type="button"
              aria-label="Walk Right"
              onPointerDown={() => setPadDir(0, 1)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal active:bg-deep-walnut active:text-cream"
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>
          <button
            type="button"
            aria-label="Walk Back"
            onPointerDown={() => setPadDir(-1, 0)}
            onPointerUp={() => setPadDir(0, 0)}
            onPointerLeave={() => setPadDir(0, 0)}
            onPointerCancel={() => setPadDir(0, 0)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal active:bg-deep-walnut active:text-cream"
          >
            <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.7} />
          </button>
        </div>
      )}

      {/* Contextual Proximity Prompt Pill + Bottom Navigation Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 p-4 sm:p-6">
        {viewMode === 'room' && nearestAction && !openDoorId && (
          <button
            type="button"
            onClick={handleTriggerNearestAction}
            className="pointer-events-auto flex cursor-pointer items-center gap-2.5 border border-walnut bg-charcoal/95 px-4 py-2.5 text-cream shadow-[0_12px_30px_rgba(41,37,31,0.3)] backdrop-blur-md transition-transform hover:scale-[1.02] hover:bg-deep-walnut"
          >
            <span className="flex h-5 w-5 items-center justify-center border border-cream/40 font-sans text-[10px] font-semibold">
              E
            </span>
            <PromptIcon className="h-4 w-4 text-soft-beige" strokeWidth={1.6} />
            <span className="font-sans text-[11px] font-medium tracking-[0.06em]">
              {nearestAction.label}
            </span>
          </button>
        )}

        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 border border-charcoal/14 bg-cream/94 px-3 py-2.5 shadow-[0_14px_38px_rgba(41,37,31,0.16)] backdrop-blur-md">
          {spec.mode === 'complete-home' && (
            <button
              type="button"
              onClick={() => {
                clearDoorTransition()
                setViewMode('exterior')
              }}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 border px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
                viewMode === 'exterior'
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : 'border-charcoal/16 bg-white text-charcoal hover:border-walnut'
              }`}
            >
              <Home className="h-3 w-3" strokeWidth={1.5} />
              <span>Exterior</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              clearDoorTransition()
              setViewMode('entrance')
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 border px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
              viewMode === 'entrance'
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/16 bg-white text-charcoal hover:border-walnut'
            }`}
          >
            <Eye className="h-3 w-3" strokeWidth={1.5} />
            <span>Entrance</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearDoorTransition()
              setViewMode('overview')
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 border px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
              viewMode === 'overview'
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/16 bg-white text-charcoal hover:border-walnut'
            }`}
          >
            <Compass className="h-3 w-3" strokeWidth={1.5} />
            <span>Interior Overview</span>
          </button>

          {viewMode === 'room' && activeRoom ? (
            <span className="inline-flex h-8 items-center gap-1.5 border border-deep-walnut/40 bg-charcoal px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream">
              <Footprints className="h-3 w-3 text-soft-beige" strokeWidth={1.6} />
              <span>{activeRoom.roomName}</span>
            </span>
          ) : (
            mainEntryRoom && (
              <button
                type="button"
                onClick={() => enterRoom(mainEntryRoom.roomId, null)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-deep-walnut bg-charcoal px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-deep-walnut"
              >
                <Footprints className="h-3 w-3" strokeWidth={1.6} />
                <span>Walk Inside ({mainEntryRoom.roomName})</span>
              </button>
            )
          )}
        </div>

        <p className="pointer-events-auto border border-charcoal/10 bg-cream/84 px-3 py-1 font-sans text-[10px] text-charcoal/65 backdrop-blur-sm">
          {viewMode === 'room'
            ? 'Click floor or use WASD / Arrows to walk • Drag cursor left/right to look • Walk near doors, bed, sofa or almari and press E.'
            : viewMode === 'entrance'
              ? 'Click "Walk Inside" or the front door to step in and control your 3D human.'
              : showFurniture
                ? 'Click "Walk Inside" (or click any room) to enter and walk freely through doors.'
                : 'Empty shell view • Toggle Furnished above to preview with AUREVA store furniture.'}
        </p>
      </div>

      <ExploreHomeLoader isReady={isReady} />
    </main>
  )
}
