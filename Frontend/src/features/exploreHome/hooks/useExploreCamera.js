import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ANIMATION_DURATIONS, GSAP_EASE } from '../constants/animationConfig'
import {
  getResponsiveCameraPosition,
  ROOM_CAMERA_CONFIG,
  ROOM_NAV_ORDER,
} from '../constants/roomCameraConfig'
import { prefersReducedMotion } from '../utils/webglSupport'

function applyLimits(controls, limits) {
  if (!controls || !limits) return
  controls.minDistance = limits.minDistance
  controls.maxDistance = limits.maxDistance
  controls.minPolarAngle = limits.minPolarAngle
  controls.maxPolarAngle = limits.maxPolarAngle
  controls.minAzimuthAngle = limits.minAzimuthAngle ?? -Infinity
  controls.maxAzimuthAngle = limits.maxAzimuthAngle ?? Infinity
}

/**
 * Manages Explore Home camera state (`overview | transitioning | interior`),
 * cinematic one-shot intro reveal, rapid-click-safe GSAP transitions, and
 * OrbitControls locking/limit restoration.
 */
export function useExploreCamera() {
  const controlsRef = useRef(null)
  const timelineRef = useRef(null)
  const transitionIdRef = useRef(0)
  const introPlayedRef = useRef(false)

  const [navigationMode, setNavigationMode] = useState('overview')
  const [selectedRoomId, setSelectedRoomId] = useState(null)
  const [hoveredRoomId, setHoveredRoomId] = useState(null)
  const selectedRoomIdRef = useRef(null)

  useEffect(() => {
    selectedRoomIdRef.current = selectedRoomId
  }, [selectedRoomId])

  const clearActiveTweens = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill()
      timelineRef.current = null
    }
  }, [])

  const transitionToPreset = useCallback(
    (
      preset,
      {
        nextRoomId = null,
        targetMode = 'overview',
        duration = ANIMATION_DURATIONS.roomEnter,
        ease = GSAP_EASE.camera,
      } = {},
    ) => {
      const controls = controlsRef.current
      if (!controls?.object) {
        setSelectedRoomId(nextRoomId)
        setNavigationMode(targetMode)
        return
      }

      clearActiveTweens()
      const myTransitionId = ++transitionIdRef.current

      const camera = controls.object
      const [px, py, pz] = getResponsiveCameraPosition(preset)
      const [tx, ty, tz] = preset.target

      setSelectedRoomId(nextRoomId)
      setHoveredRoomId(null)

      if (prefersReducedMotion() || duration <= 0) {
        camera.position.set(px, py, pz)
        controls.target.set(tx, ty, tz)
        applyLimits(controls, preset.limits)
        controls.enabled = true
        controls.update()
        setNavigationMode(targetMode)
        return
      }

      setNavigationMode('transitioning')
      controls.enabled = false

      controls.minDistance = 0.5
      controls.maxDistance = 60
      controls.minPolarAngle = 0.05
      controls.maxPolarAngle = Math.PI * 0.49
      controls.minAzimuthAngle = -Infinity
      controls.maxAzimuthAngle = Infinity

      const tl = gsap.timeline({
        onUpdate: () => {
          if (transitionIdRef.current === myTransitionId) {
            controls.update()
          }
        },
        onComplete: () => {
          if (transitionIdRef.current !== myTransitionId) return
          applyLimits(controls, preset.limits)
          controls.enabled = true
          controls.update()
          timelineRef.current = null
          setNavigationMode(targetMode)
        },
      })

      tl.to(
        camera.position,
        { x: px, y: py, z: pz, duration, ease },
        0,
      ).to(
        controls.target,
        { x: tx, y: ty, z: tz, duration, ease },
        0,
      )

      timelineRef.current = tl
    },
    [clearActiveTweens],
  )

  const playIntroReveal = useCallback(() => {
    const controls = controlsRef.current
    if (!controls?.object) return

    // On Canvas remounts (e.g., quality preset switch or WebGL retry), restore
    // the active room or overview immediately instead of leaving the camera at INTRO_CAMERA_START.
    if (introPlayedRef.current) {
      const activeRoomId = selectedRoomIdRef.current
      const activePreset =
        (activeRoomId && ROOM_CAMERA_CONFIG[activeRoomId]) ||
        ROOM_CAMERA_CONFIG.overview
      const [px, py, pz] = getResponsiveCameraPosition(activePreset)
      controls.object.position.set(px, py, pz)
      controls.target.set(...activePreset.target)
      applyLimits(controls, activePreset.limits)
      controls.enabled = true
      controls.update()
      return
    }

    introPlayedRef.current = true
    if (prefersReducedMotion()) {
      const [px, py, pz] = getResponsiveCameraPosition(ROOM_CAMERA_CONFIG.overview)
      controls.object.position.set(px, py, pz)
      controls.target.set(...ROOM_CAMERA_CONFIG.overview.target)
      applyLimits(controls, ROOM_CAMERA_CONFIG.overview.limits)
      controls.update()
      return
    }
    transitionToPreset(ROOM_CAMERA_CONFIG.overview, {
      nextRoomId: null,
      targetMode: 'overview',
      duration: ANIMATION_DURATIONS.introReveal,
      ease: GSAP_EASE.introReveal,
    })
  }, [transitionToPreset])

  const selectRoom = useCallback(
    (roomId) => {
      const preset = ROOM_CAMERA_CONFIG[roomId]
      if (!preset || roomId === 'overview') return
      introPlayedRef.current = true
      const isSwitch = Boolean(selectedRoomId && selectedRoomId !== roomId)
      transitionToPreset(preset, {
        nextRoomId: roomId,
        targetMode: 'interior',
        duration: isSwitch
          ? ANIMATION_DURATIONS.roomSwitch
          : ANIMATION_DURATIONS.roomEnter,
        ease: GSAP_EASE.camera,
      })
    },
    [selectedRoomId, transitionToPreset],
  )

  const goToOverview = useCallback(
    (options = {}) => {
      introPlayedRef.current = true
      transitionToPreset(ROOM_CAMERA_CONFIG.overview, {
        nextRoomId: null,
        targetMode: 'overview',
        duration: options.duration ?? ANIMATION_DURATIONS.overviewReturn,
        ease: GSAP_EASE.camera,
      })
    },
    [transitionToPreset],
  )

  const goToPreviousRoom = useCallback(() => {
    const idx = selectedRoomId ? ROOM_NAV_ORDER.indexOf(selectedRoomId) : 0
    const prevIdx = (idx - 1 + ROOM_NAV_ORDER.length) % ROOM_NAV_ORDER.length
    selectRoom(ROOM_NAV_ORDER[prevIdx])
  }, [selectedRoomId, selectRoom])

  const goToNextRoom = useCallback(() => {
    const idx = selectedRoomId ? ROOM_NAV_ORDER.indexOf(selectedRoomId) : -1
    const nextIdx = (idx + 1) % ROOM_NAV_ORDER.length
    selectRoom(ROOM_NAV_ORDER[nextIdx])
  }, [selectedRoomId, selectRoom])

  const handleRoomHoverChange = useCallback((roomId, isHovering) => {
    if (isHovering) {
      setHoveredRoomId(roomId)
      if (typeof document !== 'undefined') document.body.style.cursor = 'pointer'
    } else {
      setHoveredRoomId((prev) => (prev === roomId ? null : prev))
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
  }, [])

  useEffect(() => {
    return () => {
      clearActiveTweens()
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
  }, [clearActiveTweens])

  return {
    controlsRef,
    navigationMode,
    selectedRoomId,
    hoveredRoomId,
    playIntroReveal,
    selectRoom,
    goToOverview,
    goToPreviousRoom,
    goToNextRoom,
    handleRoomHoverChange,
    clearActiveTweens,
  }
}
