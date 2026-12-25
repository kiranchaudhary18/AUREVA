import { useEffect, useRef, useState } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { shouldShowConsultant } from '../../constants/characterConfig'
import {
  ENTRANCE_STATES,
  ENTRANCE_TIMINGS,
  getDoorOpenAngle,
} from '../../constants/entranceFlow'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { AUREVARepresentative } from '../characters/AUREVARepresentative'

/**
 * Interactive architectural main entrance (Step 5):
 * - Physical doorbell push button with hover glow, press animation & mobile tap target
 * - Warm interior foyer glow & subtle shadow sweep behind entrance after bell rings
 * - Accurate configurable hinge pivot door rotation driven by GSAP (stationary frame/walls)
 * - Zero human character meshes yet (reserved for Step 6)
 */
export function HouseEntrance({
  entrance,
  plinthHeight,
  facadeZ,
  materials,
  entranceState = ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  representativeAnimState = null,
  walkWaypoints = null,
  walkDurationSec = 2.35,
  greetingSeq = 0,
  onWalkComplete,
  onDoorbellPress,
}) {
  const {
    x = 0,
    doorWidth,
    doorHeight,
    hingeSide = 'left',
    openAngleDeg = 102,
    porchWidth,
    porchDepth,
    stepsCount = 2,
    hasCanopy = true,
    hasPergola = false,
    hasSidelight = true,
  } = entrance

  const stepH = plinthHeight / stepsCount
  const porchTopY = plinthHeight
  const doorCenterY = porchTopY + doorHeight / 2
  const doorbellX = doorWidth / 2 + (hasSidelight ? 0.56 : 0.28)

  const doorPivotRef = useRef(null)
  const bellButtonRef = useRef(null)
  const ringRef = useRef(null)
  const foyerLightRef = useRef(null)
  const shadowSweepRef = useRef(null)
  const sidelightGlowRef = useRef(null)

  const [isBellHovered, setIsBellHovered] = useState(false)

  const isDoorbellActive = entranceState === ENTRANCE_STATES.WAITING_AT_DOOR
  const isBellPressedState =
    entranceState === ENTRANCE_STATES.DOORBELL_PRESSED ||
    entranceState === ENTRANCE_STATES.DOOR_OPENING ||
    entranceState === ENTRANCE_STATES.DOOR_OPEN ||
    entranceState === ENTRANCE_STATES.READY_FOR_WELCOME
  const showConsultant = shouldShowConsultant(entranceState)

  // Reset hover cursor cleanly whenever doorbell becomes inactive or unmounts
  useEffect(() => {
    if (!isDoorbellActive && isBellHovered) {
      setIsBellHovered(false)
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
    return () => {
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
  }, [isDoorbellActive, isBellHovered])

  // Drive physical door rotation around exact hinge pivot
  useEffect(() => {
    const pivot = doorPivotRef.current
    if (!pivot) return undefined

    const shouldOpen =
      entranceState === ENTRANCE_STATES.DOOR_OPENING ||
      entranceState === ENTRANCE_STATES.DOOR_OPEN ||
      entranceState === ENTRANCE_STATES.READY_FOR_WELCOME

    const targetY = shouldOpen ? getDoorOpenAngle(hingeSide, openAngleDeg) : 0
    const duration = shouldOpen
      ? entranceState === ENTRANCE_STATES.DOOR_OPENING
        ? ENTRANCE_TIMINGS.doorOpenDurationSec
        : 0
      : 0.45

    gsap.killTweensOf(pivot.rotation)
    if (prefersReducedMotion() || duration <= 0) {
      pivot.rotation.y = targetY
      return undefined
    }

    gsap.to(pivot.rotation, {
      y: targetY,
      duration,
      ease: shouldOpen ? 'power2.inOut' : 'power2.out',
    })
    return () => {
      gsap.killTweensOf(pivot.rotation)
    }
  }, [entranceState, hingeSide, openAngleDeg])

  // Animate physical doorbell push button depression
  useEffect(() => {
    const btn = bellButtonRef.current
    if (!btn) return undefined
    if (entranceState === ENTRANCE_STATES.DOORBELL_PRESSED) {
      gsap.killTweensOf(btn.position)
      if (prefersReducedMotion()) {
        btn.position.z = 0.019
        return undefined
      }
      gsap.timeline()
        .to(btn.position, { z: 0.008, duration: 0.1, ease: 'power2.in' })
        .to(btn.position, { z: 0.019, duration: 0.24, ease: 'back.out(2)' })
    }
    return () => {
      gsap.killTweensOf(btn.position)
    }
  }, [entranceState])

  // Subtle foyer light & sidelight shadow sweep when someone approaches inside
  useEffect(() => {
    const light = foyerLightRef.current
    const sweep = shadowSweepRef.current
    if (light) {
      gsap.killTweensOf(light)
      const targetIntensity =
        entranceState === ENTRANCE_STATES.DOORBELL_PRESSED
          ? 3.0
          : entranceState === ENTRANCE_STATES.DOOR_OPENING ||
              entranceState === ENTRANCE_STATES.DOOR_OPEN ||
              entranceState === ENTRANCE_STATES.READY_FOR_WELCOME
            ? 5.2
            : 0.85
      gsap.to(light, {
        intensity: targetIntensity,
        duration: prefersReducedMotion() ? 0.05 : 1.0,
        ease: 'power2.out',
      })
    }

    if (sweep) {
      gsap.killTweensOf(sweep.position)
      gsap.killTweensOf(sweep.material)
      if (entranceState === ENTRANCE_STATES.DOORBELL_PRESSED && !prefersReducedMotion()) {
        sweep.position.x = -0.35
        sweep.material.opacity = 0.0
        gsap.timeline()
          .to(sweep.material, { opacity: 0.42, duration: 0.55, ease: 'power1.out' }, 0.35)
          .to(sweep.position, { x: 0.0, duration: 1.5, ease: 'power2.inOut' }, 0.35)
      } else {
        sweep.material.opacity = 0.0
      }
    }
  }, [entranceState])

  // Subtle pulsing halo around active doorbell button + sidelight warmth
  useFrame((state) => {
    if (ringRef.current && isDoorbellActive && !prefersReducedMotion()) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.1) * 0.14
      ringRef.current.scale.set(s, s, 1)
    }
    if (sidelightGlowRef.current) {
      sidelightGlowRef.current.emissiveIntensity =
        entranceState === ENTRANCE_STATES.DOORBELL_PRESSED
          ? 0.72 + Math.sin(state.clock.elapsedTime * 4) * 0.08
          : isBellPressedState
            ? 0.62
            : 0.34
    }
  })

  const hingeX = hingeSide === 'right' ? doorWidth / 2 : -doorWidth / 2
  const leafOffsetX = hingeSide === 'right' ? -doorWidth / 2 : doorWidth / 2
  const handleOffsetX =
    hingeSide === 'right' ? -doorWidth * 0.34 : doorWidth * 0.34

  const handleBellClick = (e) => {
    e.stopPropagation()
    if (!isDoorbellActive) return
    onDoorbellPress?.()
  }

  return (
    <group position={[x, 0, facadeZ]} name="house-main-entrance">
      {/* Main Entry Porch Deck */}
      <mesh
        position={[0, porchTopY / 2, porchDepth / 2]}
        receiveShadow
        castShadow
        material={materials.stoneFloor}
      >
        <boxGeometry args={[porchWidth, porchTopY, porchDepth]} />
      </mesh>

      {/* Approach Steps */}
      {Array.from({ length: stepsCount }).map((_, idx) => {
        const height = stepH * (stepsCount - idx)
        const depth = 0.42
        const z = porchDepth + depth / 2 + idx * depth
        return (
          <mesh
            key={`step-${idx}`}
            position={[0, height / 2, z]}
            receiveShadow
            castShadow
            material={materials.stoneStep}
          >
            <boxGeometry args={[porchWidth - 0.5 + idx * 0.25, height, depth]} />
          </mesh>
        )
      })}

      {/* Recessed Warm Entry Surround Portal (split into top + left + right so opening stays clear) */}
      {/* Left Jamb Backing */}
      <mesh
        position={[-(doorWidth / 2 + (hasSidelight ? 0.58 : 0.26)), porchTopY + (doorHeight + 0.42) / 2, 0.08]}
        castShadow
        receiveShadow
        material={materials.walnutCladding}
      >
        <boxGeometry args={[hasSidelight ? 0.96 : 0.44, doorHeight + 0.42, 0.24]} />
      </mesh>
      {/* Right Jamb Backing (mounts doorbell) */}
      <mesh
        position={[doorWidth / 2 + 0.38, porchTopY + (doorHeight + 0.42) / 2, 0.08]}
        castShadow
        receiveShadow
        material={materials.walnutCladding}
      >
        <boxGeometry args={[0.72, doorHeight + 0.42, 0.24]} />
      </mesh>
      {/* Top Lintel */}
      <mesh
        position={[0, porchTopY + doorHeight + 0.21, 0.08]}
        castShadow
        receiveShadow
        material={materials.walnutCladding}
      >
        <boxGeometry args={[doorWidth + (hasSidelight ? 1.55 : 1.05), 0.42, 0.24]} />
      </mesh>

      {/* Stationary Warm Interior Foyer Vestibule Revealed When Door Swings Open */}
      <group position={[0, porchTopY, 0.16]} name="entrance-foyer-interior">
        {/* Warm recessed backdrop inside doorway */}
        <mesh position={[0, doorHeight / 2, -0.02]}>
          <planeGeometry args={[doorWidth + 0.04, doorHeight + 0.02]} />
          <meshStandardMaterial color="#EFE6D8" roughness={0.9} metalness={0.01} />
        </mesh>
        {/* Subtle inner architectural walnut wainscot hint */}
        <mesh position={[0, 0.48, -0.012]}>
          <planeGeometry args={[doorWidth + 0.02, 0.96]} />
          <meshStandardMaterial color="#C8B094" roughness={0.75} metalness={0.02} />
        </mesh>
        {/* Inner warm pendant ceiling glow point light */}
        <pointLight
          ref={foyerLightRef}
          position={[0, doorHeight - 0.18, 0.22]}
          color="#FFE3B3"
          intensity={0.85}
          distance={5.5}
          decay={2}
        />
        {/* Subtle moving shadow band simulating approaching presence (NO character mesh) */}
        <mesh ref={shadowSweepRef} position={[-0.35, 0.92, -0.004]}>
          <planeGeometry args={[0.42, 1.55]} />
          <meshBasicMaterial
            color="#3B2E22"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Crisp Stationary Charcoal Outer Door Frame (Left, Right, Top members only) */}
      <mesh position={[-(doorWidth / 2 + 0.055), doorCenterY, 0.19]} material={materials.charcoal}>
        <boxGeometry args={[0.075, doorHeight + 0.08, 0.1]} />
      </mesh>
      <mesh position={[doorWidth / 2 + 0.055, doorCenterY, 0.19]} material={materials.charcoal}>
        <boxGeometry args={[0.075, doorHeight + 0.08, 0.1]} />
      </mesh>
      <mesh position={[0, porchTopY + doorHeight + 0.035, 0.19]} material={materials.charcoal}>
        <boxGeometry args={[doorWidth + 0.185, 0.07, 0.1]} />
      </mesh>

      {/* === HINGED FRONT DOOR ASSEMBLY (rotates smoothly around exact hinge edge) === */}
      <group
        ref={doorPivotRef}
        position={[hingeX, 0, 0.22]}
        name="front-door-hinge-pivot"
      >
        <group position={[leafOffsetX, 0, 0]}>
          {/* Solid Deep Walnut Front Door Leaf */}
          <RoundedBox
            args={[doorWidth, doorHeight, 0.08]}
            radius={0.015}
            smoothness={2}
            position={[0, doorCenterY, 0]}
            castShadow
            receiveShadow
            material={materials.deepWalnutDoor}
          />

          {/* Subtle Vertical Timber Groove Reveals */}
          {[-0.28, 0, 0.28].map((offset) => (
            <mesh
              key={`groove-${offset}`}
              position={[offset * doorWidth * 0.85, doorCenterY, 0.044]}
              material={materials.charcoal}
            >
              <boxGeometry args={[0.016, doorHeight - 0.18, 0.01]} />
            </mesh>
          ))}

          {/* Vertical Brushed Brass Pull Handle */}
          <mesh
            position={[handleOffsetX, porchTopY + 1.15, 0.085]}
            castShadow
            material={materials.brass}
          >
            <cylinderGeometry args={[0.018, 0.018, 0.88, 12]} />
          </mesh>
          {[porchTopY + 0.82, porchTopY + 1.48].map((sy) => (
            <mesh
              key={`standoff-${sy}`}
              position={[handleOffsetX, sy, 0.055]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.brass}
            >
              <cylinderGeometry args={[0.012, 0.012, 0.06, 10]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Warm Frosted Glass Sidelight Panel (brightens warmly when someone approaches) */}
      {hasSidelight && (
        <group position={[-(doorWidth / 2 + 0.34), doorCenterY, 0.2]}>
          <mesh material={materials.charcoal}>
            <boxGeometry args={[0.42, doorHeight + 0.06, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.32, doorHeight - 0.1, 0.03]} />
            <meshStandardMaterial
              ref={sidelightGlowRef}
              color="#EAD8BE"
              emissive="#E3B982"
              emissiveIntensity={0.34}
              roughness={0.25}
              metalness={0.05}
            />
          </mesh>
        </group>
      )}

      {/* === INTERACTIVE PHYSICAL DOORBELL PLATE (Step 5) === */}
      <group
        position={[doorbellX, porchTopY + 1.32, 0.22]}
        name="exterior-doorbell-interactive"
      >
        {/* Brushed Charcoal Wall Plate */}
        <RoundedBox
          args={[0.14, 0.24, 0.032]}
          radius={0.012}
          smoothness={2}
          castShadow
          material={materials.charcoal}
        />

        {/* Animated Physical Brass Push Button */}
        <mesh
          ref={bellButtonRef}
          position={[0, 0.035, 0.019]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.032, 0.034, 0.022, 20]} />
          <meshStandardMaterial
            color={isBellHovered && isDoorbellActive ? '#DFC191' : '#B89768'}
            emissive={
              isBellPressedState
                ? '#FFB95C'
                : isBellHovered && isDoorbellActive
                  ? '#C49A5E'
                  : '#000000'
            }
            emissiveIntensity={isBellPressedState ? 0.65 : isBellHovered ? 0.35 : 0}
            roughness={0.26}
            metalness={0.82}
          />
        </mesh>

        {/* Subtle Glowing Status LED Strip */}
        <mesh position={[0, -0.058, 0.019]}>
          <boxGeometry args={[0.052, 0.012, 0.008]} />
          <meshStandardMaterial
            color={isBellPressedState ? '#FFE0A3' : '#FFF1D4'}
            emissive={isBellPressedState ? '#FFAC47' : '#FFD08A'}
            emissiveIntensity={isBellPressedState ? 2.6 : 1.4}
            roughness={0.25}
          />
        </mesh>

        {/* Soft Pulsing Attention Ring while waiting at the door */}
        {isDoorbellActive && (
          <mesh ref={ringRef} position={[0, 0.035, 0.024]}>
            <ringGeometry args={[0.044, 0.056, 28]} />
            <meshBasicMaterial
              color="#FFE2AE"
              transparent
              opacity={isBellHovered ? 0.92 : 0.6}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Generous Invisible Hit Target for Reliable Mobile Tap & Desktop Click */}
        <mesh
          position={[0, 0.01, 0.045]}
          onPointerOver={(e) => {
            if (!isDoorbellActive) return
            e.stopPropagation()
            setIsBellHovered(true)
            if (typeof document !== 'undefined') document.body.style.cursor = 'pointer'
          }}
          onPointerOut={(e) => {
            e.stopPropagation()
            setIsBellHovered(false)
            if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
          }}
          onClick={handleBellClick}
        >
          <boxGeometry args={[0.38, 0.44, 0.14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Twin Exterior Architectural Wall Sconces */}
      {[-1, 1].map((side) => (
        <group
          key={`sconce-${side}`}
          position={[
            side * (doorWidth / 2 + (hasSidelight ? 1.05 : 0.72)),
            porchTopY + 1.72,
            0.14,
          ]}
        >
          <mesh castShadow material={materials.charcoal}>
            <boxGeometry args={[0.11, 0.28, 0.12]} />
          </mesh>
          <mesh position={[0, 0.1, 0.02]} material={materials.warmGlow}>
            <boxGeometry args={[0.07, 0.05, 0.08]} />
          </mesh>
          <mesh position={[0, -0.1, 0.02]} material={materials.warmGlow}>
            <boxGeometry args={[0.07, 0.05, 0.08]} />
          </mesh>
        </group>
      ))}

      {/* Subtle Warm Porch Downlight Glow */}
      <pointLight
        position={[0, porchTopY + doorHeight + 0.25, 1.05]}
        color="#FFE8C2"
        intensity={1.6}
        distance={7}
        decay={2}
      />

      {/* === AUREVA HUMAN REPRESENTATIVE (strictly revealed only after door opens) === */}
      <AUREVARepresentative
        visible={showConsultant}
        entrance={entrance}
        plinthHeight={porchTopY}
        animationStateOverride={representativeAnimState}
        walkWaypoints={walkWaypoints}
        walkDurationSec={walkDurationSec}
        greetingSeq={greetingSeq}
        onWalkComplete={onWalkComplete}
      />

      {/* Cantilevered Entrance Canopy / Timber Soffit */}
      {hasCanopy && (
        <group position={[0, porchTopY + doorHeight + 0.42, porchDepth / 2 + 0.18]}>
          <mesh castShadow receiveShadow material={materials.charcoal}>
            <boxGeometry args={[porchWidth + 0.3, 0.14, porchDepth + 0.45]} />
          </mesh>
          <mesh position={[0, -0.08, 0]} material={materials.walnutCladding}>
            <boxGeometry args={[porchWidth + 0.16, 0.04, porchDepth + 0.32]} />
          </mesh>
        </group>
      )}

      {/* Optional Architectural Side Pergola Fins (3 BHK, 4 BHK, Luxury Villa) */}
      {hasPergola && (
        <group position={[porchWidth / 2 + 0.9, porchTopY + doorHeight + 0.42, 0.95]}>
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh
              key={`pergola-${i}`}
              position={[-0.7 + i * 0.36, 0, 0]}
              castShadow
              material={materials.deepWalnutDoor}
            >
              <boxGeometry args={[0.09, 0.12, 1.9]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}
