import { memo, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  CHARACTER_STATES,
  CONSULTANT_CONFIG,
  getConsultantPlacement,
} from '../../constants/characterConfig'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { CharacterModel } from './CharacterModel'

/**
 * High-level AUREVA furniture consultant character component (Steps 6–7).
 * - Strictly unmounted (`null`) until `visible` is true.
 * - Supports entrance doorway reveal, greeting replay, smooth turn-around & walking
 *   along configurable waypoints, and direct placement inside the Living Room arrival view.
 */
export const AUREVARepresentative = memo(function AUREVARepresentative({
  visible = false,
  entrance = null,
  plinthHeight = 0.44,
  positionOverride = null,
  rotationYOverride = null,
  animationStateOverride = null,
  walkWaypoints = null,
  walkDurationSec = 2.35,
  greetingSeq = 0,
  onWalkComplete,
  onReady,
  onAnimationStateChange,
}) {
  const rootRef = useRef(null)
  const greetingTimerRef = useRef(null)
  const walkTweenRef = useRef(null)
  const [internalAnimState, setInternalAnimState] = useState(
    CHARACTER_STATES.IDLE,
  )

  const activeAnimState = animationStateOverride || internalAnimState
  const basePlacement = positionOverride
    ? { position: positionOverride, rotationY: rotationYOverride ?? 0 }
    : getConsultantPlacement(entrance, plinthHeight)

  useEffect(() => {
    onAnimationStateChange?.(activeAnimState)
  }, [activeAnimState, onAnimationStateChange])

  // Natural reveal / greeting replay (only when NOT currently walking or externally overridden to talk/walk)
  useEffect(() => {
    if (!visible) {
      if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current)
      if (walkTweenRef.current) walkTweenRef.current.kill()
      setInternalAnimState(CHARACTER_STATES.IDLE)
      return undefined
    }
    if (animationStateOverride === CHARACTER_STATES.WALKING) {
      return undefined
    }

    const group = rootRef.current
    const reduced = prefersReducedMotion()

    if (group && !positionOverride) {
      gsap.killTweensOf(group.position)
      gsap.killTweensOf(group.rotation)

      if (reduced) {
        group.position.set(...basePlacement.position)
        group.rotation.y = basePlacement.rotationY
      } else {
        group.position.set(
          basePlacement.position[0],
          basePlacement.position[1],
          basePlacement.position[2] - 0.12,
        )
        group.rotation.y = 0
        gsap.to(group.position, {
          z: basePlacement.position[2],
          duration: 0.72,
          ease: 'power2.out',
        })
        gsap.to(group.rotation, {
          y: basePlacement.rotationY,
          duration: 0.85,
          ease: 'power2.out',
        })
      }
    }

    setInternalAnimState(CHARACTER_STATES.GREETING)
    if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current)
    greetingTimerRef.current = setTimeout(
      () => {
        setInternalAnimState(CHARACTER_STATES.IDLE)
      },
      reduced ? 400 : CONSULTANT_CONFIG.greetingDurationMs,
    )

    return () => {
      if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current)
      if (group) {
        gsap.killTweensOf(group.position)
        gsap.killTweensOf(group.rotation)
      }
    }
  }, [
    visible,
    greetingSeq,
    positionOverride,
    animationStateOverride,
    basePlacement.position[0],
    basePlacement.position[1],
    basePlacement.position[2],
    basePlacement.rotationY,
  ])

  // Smooth waypoint walking toward the interior when animationStateOverride === 'walking'
  useEffect(() => {
    if (
      !visible ||
      animationStateOverride !== CHARACTER_STATES.WALKING ||
      !Array.isArray(walkWaypoints) ||
      walkWaypoints.length < 2
    ) {
      return undefined
    }

    const group = rootRef.current
    if (!group) return undefined

    if (walkTweenRef.current) walkTweenRef.current.kill()

    if (prefersReducedMotion()) {
      const end = walkWaypoints[walkWaypoints.length - 1]
      group.position.set(end[0], end[1], end[2])
      group.rotation.y = Math.PI
      onWalkComplete?.()
      return undefined
    }

    const start = walkWaypoints[0]
    const mid = walkWaypoints[1]
    const end = walkWaypoints[walkWaypoints.length - 1]
    group.position.set(start[0], start[1], start[2])

    const tl = gsap.timeline({
      onComplete: () => {
        walkTweenRef.current = null
        onWalkComplete?.()
      },
    })

    // Turn naturally toward the open doorway interior, then walk smoothly along waypoints
    tl.to(
      group.rotation,
      { y: Math.PI, duration: 0.45, ease: 'power2.inOut' },
      0,
    )
    tl.to(
      group.position,
      {
        x: mid[0],
        y: mid[1],
        z: mid[2],
        duration: walkDurationSec * 0.45,
        ease: 'power1.in',
      },
      0.28,
    )
    tl.to(
      group.position,
      {
        x: end[0],
        y: end[1],
        z: end[2],
        duration: walkDurationSec * 0.55,
        ease: 'power1.out',
      },
      0.28 + walkDurationSec * 0.45,
    )

    walkTweenRef.current = tl
    return () => {
      if (walkTweenRef.current) {
        walkTweenRef.current.kill()
        walkTweenRef.current = null
      }
    }
  }, [visible, animationStateOverride, walkWaypoints, walkDurationSec, onWalkComplete])

  if (!visible) return null

  return (
    <group
      ref={rootRef}
      name={CONSULTANT_CONFIG.id}
      position={basePlacement.position}
      rotation={[0, basePlacement.rotationY, 0]}
      userData={{
        characterId: CONSULTANT_CONFIG.id,
        characterName: CONSULTANT_CONFIG.name,
        characterRole: CONSULTANT_CONFIG.role,
      }}
    >
      <CharacterModel
        modelPath={CONSULTANT_CONFIG.modelPath}
        animationState={activeAnimState}
        scale={CONSULTANT_CONFIG.scale}
        onReady={onReady}
      />
    </group>
  )
})
