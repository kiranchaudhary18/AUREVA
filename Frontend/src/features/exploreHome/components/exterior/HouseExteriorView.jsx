import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import {
  canTransitionEntrance,
  ENTRANCE_STATES,
  ENTRANCE_TIMINGS,
  transitionEntranceState,
} from '../../constants/entranceFlow'
import { CHARACTER_STATES } from '../../constants/characterConfig'
import {
  getExteriorConfig,
  getResponsiveExteriorCamera,
} from '../../constants/exteriorConfig'
import {
  getWelcomeWaypoints,
  transitionWelcomeState,
  WELCOME_STATES,
  WELCOME_TIMINGS,
} from '../../constants/welcomeFlow'
import { useDeviceQuality } from '../../hooks/useDeviceQuality'
import { useEntranceAudio } from '../../hooks/useEntranceAudio'
import { isWebGLAvailable, prefersReducedMotion } from '../../utils/webglSupport'
import {
  ExploreHomeFallback,
  SceneErrorBoundary,
} from '../ExploreHomeErrorBoundary'
import { ExploreHomeLoader } from '../ExploreHomeLoader'
import { HouseExteriorOverlay } from './HouseExteriorOverlay'
import { HouseExteriorScene } from './HouseExteriorScene'

function applyLimits(controls, limits) {
  if (!controls || !limits) return
  controls.minDistance = limits.minDistance
  controls.maxDistance = limits.maxDistance
  controls.minPolarAngle = limits.minPolarAngle
  controls.maxPolarAngle = limits.maxPolarAngle
}

/**
 * Full-viewport 3D House Exterior & Interactive Main Entrance experience (Steps 4–5).
 * Orchestrates deterministic state transitions:
 *   exteriorOverview -> entranceApproach -> waitingAtDoor
 *                    -> doorbellPressed -> doorOpening -> doorOpen -> readyForWelcome
 */
export function HouseExteriorView({
  selectedHomeType = null,
  selectedLayoutId = null,
  onBackToHomeConfig,
  onEnterLivingRoomArrival,
}) {
  const config = useMemo(
    () => getExteriorConfig(selectedHomeType, selectedLayoutId),
    [selectedHomeType, selectedLayoutId],
  )
  const { qualityPreset } = useDeviceQuality()
  const { isMuted, toggleMute, playDoorbell, playDoorOpen } = useEntranceAudio()

  const controlsRef = useRef(null)
  const tweenRef = useRef(null)
  const transitionIdRef = useRef(0)
  const timersRef = useRef([])
  const stateRef = useRef(ENTRANCE_STATES.EXTERIOR_OVERVIEW)
  const welcomeStateRef = useRef(WELCOME_STATES.IDLE)
  const entryFadeTimerRef = useRef(null)

  const [webglSupported, setWebglSupported] = useState(true)
  const [contextLost, setContextLost] = useState(false)
  const [isSceneReady, setIsSceneReady] = useState(false)
  const [entranceState, setEntranceState] = useState(
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  )
  const [welcomeState, setWelcomeState] = useState(WELCOME_STATES.IDLE)
  const [greetingSeq, setGreetingSeq] = useState(0)
  const [isFadingInside, setIsFadingInside] = useState(false)
  const [canvasEl, setCanvasEl] = useState(null)
  const [retryKey, setRetryKey] = useState(0)

  const welcomeWaypoints = useMemo(
    () => getWelcomeWaypoints(config.homeType, config.footprint.plinthHeight),
    [config.homeType, config.footprint.plinthHeight],
  )
  const exteriorWalkWaypoints = useMemo(
    () => [
      welcomeWaypoints.thresholdStart,
      welcomeWaypoints.doorwayMid,
      welcomeWaypoints.interiorTarget,
    ],
    [welcomeWaypoints],
  )

  const initialPosition = useMemo(
    () => getResponsiveExteriorCamera(config.camera.overview),
    [config],
  )

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }, [])

  const scheduleStep = useCallback((fn, delayMs) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, delayMs)
    timersRef.current.push(id)
  }, [])

  const commitState = useCallback((nextState) => {
    if (!canTransitionEntrance(stateRef.current, nextState)) return false
    const updated = transitionEntranceState(stateRef.current, nextState)
    stateRef.current = updated
    setEntranceState(updated)
    return true
  }, [])

  const commitWelcomeState = useCallback((nextState) => {
    const updated = transitionWelcomeState(welcomeStateRef.current, nextState)
    if (updated === welcomeStateRef.current && nextState !== welcomeStateRef.current) {
      return false
    }
    welcomeStateRef.current = updated
    setWelcomeState(updated)
    return true
  }, [])

  const triggerInteriorArrival = useCallback(() => {
    if (entryFadeTimerRef.current) return
    setIsFadingInside(true)
    const delay = prefersReducedMotion() ? 60 : WELCOME_TIMINGS.fadeTransitionMs
    entryFadeTimerRef.current = setTimeout(() => {
      entryFadeTimerRef.current = null
      onEnterLivingRoomArrival?.(config.homeType)
    }, delay)
  }, [config.homeType, onEnterLivingRoomArrival])

  const killActiveTween = useCallback(() => {
    if (tweenRef.current) {
      tweenRef.current.kill()
      tweenRef.current = null
    }
  }, [])

  useEffect(() => {
    setWebglSupported(isWebGLAvailable())
    return () => {
      clearScheduledTimers()
      if (entryFadeTimerRef.current) clearTimeout(entryFadeTimerRef.current)
      killActiveTween()
    }
  }, [clearScheduledTimers, killActiveTween])

  useEffect(() => {
    if (!canvasEl) return undefined
    const handleLost = (event) => {
      event.preventDefault()
      clearScheduledTimers()
      setContextLost(true)
      setIsSceneReady(false)
    }
    canvasEl.addEventListener('webglcontextlost', handleLost, false)
    return () => canvasEl.removeEventListener('webglcontextlost', handleLost, false)
  }, [canvasEl, clearScheduledTimers])

  const animateCameraTo = useCallback(
    (preset, { duration = 1.25, lockAfter = false, onComplete } = {}) => {
      const controls = controlsRef.current
      if (!controls?.object) {
        onComplete?.()
        return
      }

      killActiveTween()
      const myId = ++transitionIdRef.current
      const camera = controls.object
      const [px, py, pz] = getResponsiveExteriorCamera(preset)
      const [tx, ty, tz] = preset.target

      if (prefersReducedMotion() || duration <= 0) {
        camera.position.set(px, py, pz)
        controls.target.set(tx, ty, tz)
        applyLimits(controls, preset.limits)
        controls.enabled = !lockAfter
        controls.update()
        onComplete?.()
        return
      }

      controls.enabled = false
      controls.minDistance = 1.5
      controls.maxDistance = 60
      controls.minPolarAngle = 0.08
      controls.maxPolarAngle = Math.PI * 0.49

      const tl = gsap.timeline({
        onUpdate: () => {
          if (transitionIdRef.current === myId) controls.update()
        },
        onComplete: () => {
          if (transitionIdRef.current !== myId) return
          applyLimits(controls, preset.limits)
          controls.enabled = !lockAfter
          controls.update()
          tweenRef.current = null
          onComplete?.()
        },
      })

      tl.to(camera.position, { x: px, y: py, z: pz, duration, ease: 'power3.inOut' }, 0).to(
        controls.target,
        { x: tx, y: ty, z: tz, duration, ease: 'power3.inOut' },
        0,
      )
      tweenRef.current = tl
    },
    [killActiveTween],
  )

  const handleGoToEntrance = useCallback(() => {
    if (!commitState(ENTRANCE_STATES.ENTRANCE_APPROACH)) return
    clearScheduledTimers()
    animateCameraTo(config.camera.entrance, {
      duration: ENTRANCE_TIMINGS.approachCameraSec,
      onComplete: () => {
        commitState(ENTRANCE_STATES.WAITING_AT_DOOR)
      },
    })
  }, [animateCameraTo, clearScheduledTimers, commitState, config.camera.entrance])

  const handleGoToOverview = useCallback(() => {
    if (!canTransitionEntrance(stateRef.current, ENTRANCE_STATES.EXTERIOR_OVERVIEW)) {
      return
    }
    clearScheduledTimers()
    if (entryFadeTimerRef.current) {
      clearTimeout(entryFadeTimerRef.current)
      entryFadeTimerRef.current = null
    }
    setIsFadingInside(false)
    welcomeStateRef.current = WELCOME_STATES.IDLE
    setWelcomeState(WELCOME_STATES.IDLE)
    commitState(ENTRANCE_STATES.EXTERIOR_OVERVIEW)
    animateCameraTo(config.camera.overview, {
      duration: ENTRANCE_TIMINGS.overviewCameraSec,
      lockAfter: false,
    })
  }, [animateCameraTo, clearScheduledTimers, commitState, config.camera.overview])

  const startGreetingPhase = useCallback(() => {
    commitWelcomeState(WELCOME_STATES.REPRESENTATIVE_GREETING)
    setGreetingSeq((n) => n + 1)
    if (controlsRef.current) {
      applyLimits(controlsRef.current, config.camera.doorOpen.limits)
      controlsRef.current.enabled = true
      controlsRef.current.update()
    }
    scheduleStep(
      () => {
        commitWelcomeState(WELCOME_STATES.INVITATION)
      },
      prefersReducedMotion() ? 550 : WELCOME_TIMINGS.greetingToInviteMs,
    )
  }, [commitWelcomeState, config.camera.doorOpen.limits, scheduleStep])

  const handleEnterInside = useCallback(() => {
    if (!commitWelcomeState(WELCOME_STATES.USER_CHOICE_ACK)) return
    clearScheduledTimers()

    if (controlsRef.current) {
      controlsRef.current.enabled = false
    }

    scheduleStep(() => {
      if (!commitWelcomeState(WELCOME_STATES.REPRESENTATIVE_WALKING)) return
      // First-person visitor camera smoothly glides forward toward the open foyer
      const ent = config.camera.doorOpen
      const walkPreset = {
        position: [
          0.08,
          config.footprint.plinthHeight + 1.68,
          config.footprint.depth / 2 + 1.35,
        ],
        mobilePosition: [
          0.08,
          config.footprint.plinthHeight + 1.68,
          config.footprint.depth / 2 + 1.65,
        ],
        target: [0.02, config.footprint.plinthHeight + 1.35, config.footprint.depth / 2 - 0.6],
        limits: ent.limits,
      }
      animateCameraTo(walkPreset, {
        duration: WELCOME_TIMINGS.exteriorWalkSec,
        lockAfter: true,
      })
    }, prefersReducedMotion() ? 350 : WELCOME_TIMINGS.ackToWalkMs)
  }, [animateCameraTo, clearScheduledTimers, commitWelcomeState, config])

  const handleLookAround = useCallback(() => {
    clearScheduledTimers()
    commitWelcomeState(WELCOME_STATES.LOOKING_AROUND)
    // Unlock overview orbit limits so visitor can inspect the entire home freely
    if (controlsRef.current) {
      applyLimits(controlsRef.current, config.camera.overview.limits)
      controlsRef.current.enabled = true
      controlsRef.current.update()
    }
  }, [clearScheduledTimers, commitWelcomeState, config.camera.overview.limits])

  const handleReplayGreeting = useCallback(() => {
    clearScheduledTimers()
    animateCameraTo(config.camera.doorOpen, {
      duration: 0.75,
      lockAfter: false,
      onComplete: () => {
        startGreetingPhase()
      },
    })
  }, [animateCameraTo, clearScheduledTimers, config.camera.doorOpen, startGreetingPhase])

  const handleSkipIntro = useCallback(() => {
    clearScheduledTimers()
    killActiveTween()
    triggerInteriorArrival()
  }, [clearScheduledTimers, killActiveTween, triggerInteriorArrival])

  const handleWalkComplete = useCallback(() => {
    triggerInteriorArrival()
  }, [triggerInteriorArrival])

  const handleRingDoorbell = useCallback(() => {
    // Strictly guard against duplicate triggers outside waitingAtDoor
    if (!commitState(ENTRANCE_STATES.DOORBELL_PRESSED)) return
    clearScheduledTimers()

    if (controlsRef.current) {
      controlsRef.current.enabled = false
    }

    playDoorbell()

    const waitMs = prefersReducedMotion() ? 650 : ENTRANCE_TIMINGS.doorbellWaitMs
    const openMs = prefersReducedMotion()
      ? 250
      : ENTRANCE_TIMINGS.doorOpenDurationSec * 1000

    scheduleStep(() => {
      if (!commitState(ENTRANCE_STATES.DOOR_OPENING)) return
      playDoorOpen()

      animateCameraTo(config.camera.doorOpen, {
        duration: ENTRANCE_TIMINGS.doorOpenCameraSec,
        lockAfter: true,
      })

      scheduleStep(() => {
        if (!commitState(ENTRANCE_STATES.DOOR_OPEN)) return
        scheduleStep(() => {
          commitState(ENTRANCE_STATES.READY_FOR_WELCOME)
          startGreetingPhase()
        }, prefersReducedMotion() ? 150 : ENTRANCE_TIMINGS.settleToWelcomeMs)
      }, openMs)
    }, waitMs)
  }, [
    animateCameraTo,
    clearScheduledTimers,
    commitState,
    config.camera.doorOpen,
    playDoorOpen,
    playDoorbell,
    scheduleStep,
    startGreetingPhase,
  ])

  const handleCreated = useCallback(({ gl }) => {
    setCanvasEl(gl.domElement)
    requestAnimationFrame(() => setIsSceneReady(true))
  }, [])

  const handleControlsReady = useCallback(() => {
    const controls = controlsRef.current
    if (!controls) return
    applyLimits(controls, config.camera.overview.limits)
    controls.update()
  }, [config.camera.overview.limits])

  const handleRetry = useCallback(() => {
    clearScheduledTimers()
    killActiveTween()
    stateRef.current = ENTRANCE_STATES.EXTERIOR_OVERVIEW
    setEntranceState(ENTRANCE_STATES.EXTERIOR_OVERVIEW)
    setContextLost(false)
    setIsSceneReady(false)
    setWebglSupported(isWebGLAvailable())
    setRetryKey((k) => k + 1)
  }, [clearScheduledTimers, killActiveTween])

  if (!webglSupported) {
    return (
      <ExploreHomeFallback
        title="WebGL Not Supported"
        message="Your device or browser does not support WebGL required for the 3D exterior view. You can go back to review your selected floor plan or browse our Shop."
        onRetry={onBackToHomeConfig}
      />
    )
  }

  if (contextLost) {
    return (
      <ExploreHomeFallback
        title="3D Graphics Context Paused"
        message="The graphics context was interrupted while displaying your home exterior. Click retry to reload the scene."
        onRetry={handleRetry}
      />
    )
  }

  return (
    <main
      className="explore-home-stage"
      aria-label={`AUREVA 3D Exterior — ${config.buildingLabel}`}
    >
      <SceneErrorBoundary onRetry={handleRetry}>
        <div className="explore-home-canvas-wrap">
          <Canvas
            key={`${config.homeType}-${retryKey}`}
            shadows={qualityPreset?.shadows ?? 'percentage'}
            dpr={qualityPreset?.dpr ?? [1, 1.5]}
            camera={{
              position: initialPosition,
              fov: 38,
              near: 0.2,
              far: 180,
            }}
            gl={{
              antialias: qualityPreset?.antialias ?? true,
              powerPreference: 'high-performance',
              toneMappingExposure: 1.0,
            }}
            onCreated={handleCreated}
          >
            <Suspense fallback={null}>
              <HouseExteriorScene
                config={config}
                qualityPreset={qualityPreset}
                controlsRef={controlsRef}
                entranceState={entranceState}
                representativeAnimState={
                  welcomeState === WELCOME_STATES.REPRESENTATIVE_WALKING
                    ? CHARACTER_STATES.WALKING
                    : welcomeState === WELCOME_STATES.USER_CHOICE_ACK
                      ? CHARACTER_STATES.TALKING
                      : welcomeState === WELCOME_STATES.REPRESENTATIVE_GREETING
                        ? CHARACTER_STATES.GREETING
                        : welcomeState === WELCOME_STATES.LOOKING_AROUND
                          ? CHARACTER_STATES.IDLE
                          : null
                }
                walkWaypoints={exteriorWalkWaypoints}
                walkDurationSec={WELCOME_TIMINGS.exteriorWalkSec}
                greetingSeq={greetingSeq}
                onWalkComplete={handleWalkComplete}
                onDoorbellPress={handleRingDoorbell}
                onControlsReady={handleControlsReady}
              />
            </Suspense>
          </Canvas>
        </div>
      </SceneErrorBoundary>

      <HouseExteriorOverlay
        config={config}
        entranceState={entranceState}
        welcomeState={welcomeState}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onGoToEntrance={handleGoToEntrance}
        onGoToOverview={handleGoToOverview}
        onRingDoorbell={handleRingDoorbell}
        onEnterInside={handleEnterInside}
        onLookAround={handleLookAround}
        onSkipIntro={handleSkipIntro}
        onReplayGreeting={handleReplayGreeting}
        onBackToHomeConfig={onBackToHomeConfig}
      />

      {/* Smooth warm cream crossfade while stepping across threshold into Living Room */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-cream transition-opacity duration-500 ${
          isFadingInside ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <ExploreHomeLoader isReady={isSceneReady} />
    </main>
  )
}
