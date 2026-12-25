import { useEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  AVATAR_RADIUS,
  resolveAvatarCollisions,
  resolveSafeSpawn,
} from '../../constants/roomCollision'

const FORWARD_VEC = new THREE.Vector3()
const RIGHT_VEC = new THREE.Vector3()
const UP_VEC = new THREE.Vector3(0, 1, 0)

function normalizeAngleDiff(target, current) {
  let diff = target - current
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

/**
 * Articulated, realistically proportioned (~1.74m) 3D human visitor avatar.
 * Supports BOTH:
 *  1) Direct manual user steering (camera-relative WASD / Arrow Keys / cursor pad)
 *  2) Cursor click-to-walk (`targetPos`) with animated floor destination ring
 *  3) Smooth contextual poses: 'stand', 'walk', 'sit', 'lie', 'reach'
 */
export function RoomVisitorAvatar({
  spawnPos = [0, 0, 0.9],
  spawnFacingY = Math.PI,
  targetPos = null,
  targetSeq = 0,
  facingY = Math.PI,
  pose = 'stand',
  seatHeight = 0.44,
  bedHeight = 0.48,
  roomBounds = null,
  colliders = [],
  steerInputRef = null,
  avatarPosRef = null,
  onMoveDelta = null,
  onManualMove = null,
  onTargetReached = null,
}) {
  const { camera } = useThree()
  const rootRef = useRef(null)
  const bodyRef = useRef(null)
  const torsoRef = useRef(null)
  const headRef = useRef(null)
  const leftLegRef = useRef(null)
  const rightLegRef = useRef(null)
  const leftShinRef = useRef(null)
  const rightShinRef = useRef(null)
  const leftArmRef = useRef(null)
  const rightArmRef = useRef(null)
  const rightForearmRef = useRef(null)
  const markerRef = useRef(null)

  const initializedRef = useRef(false)
  const activeGoalRef = useRef(null)
  const lastSeqRef = useRef(0)
  const arrivedNotifiedRef = useRef(false)
  const stuckTimeRef = useRef(0)

  const mats = useMemo(
    () => ({
      shirt: new THREE.MeshStandardMaterial({ color: '#EAE2D6', roughness: 0.88, metalness: 0 }),
      jacket: new THREE.MeshStandardMaterial({ color: '#8C6747', roughness: 0.84, metalness: 0.02 }),
      trousers: new THREE.MeshStandardMaterial({ color: '#2F2A24', roughness: 0.86, metalness: 0.02 }),
      shoes: new THREE.MeshStandardMaterial({ color: '#4B3629', roughness: 0.5, metalness: 0.06 }),
      skin: new THREE.MeshStandardMaterial({ color: '#C69676', roughness: 0.76, metalness: 0 }),
      hair: new THREE.MeshStandardMaterial({ color: '#2A201A', roughness: 0.9, metalness: 0 }),
      eye: new THREE.MeshStandardMaterial({ color: '#1F1814', roughness: 0.3, metalness: 0.1 }),
      marker: new THREE.MeshBasicMaterial({
        color: '#A47C59',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      }),
    }),
    [],
  )

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m?.dispose?.())
    }
  }, [mats])

  // Whenever parent sends a new walk goal (cursor click or furniture interaction), latch it
  useEffect(() => {
    if (targetSeq !== lastSeqRef.current) {
      lastSeqRef.current = targetSeq
      if (targetPos) {
        activeGoalRef.current = [targetPos[0], targetPos[1] || 0, targetPos[2]]
        arrivedNotifiedRef.current = false
        stuckTimeRef.current = 0
      } else {
        activeGoalRef.current = null
      }
    }
  }, [targetPos, targetSeq])

  useFrame((state, delta) => {
    if (!rootRef.current || !bodyRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const k = Math.min(1, dt * 6.8)

    // Snap cleanly on initial room spawn (pushed out of any obstacle)
    if (!initializedRef.current) {
      const safe = resolveSafeSpawn(spawnPos, colliders, roomBounds)
      rootRef.current.position.set(safe[0], 0, safe[2])
      rootRef.current.rotation.y = spawnFacingY
      initializedRef.current = true
      if (avatarPosRef) {
        avatarPosRef.current = {
          x: safe[0],
          y: 0,
          z: safe[2],
          facingY: spawnFacingY,
        }
      }
    }

    const prevX = rootRef.current.position.x
    const prevZ = rootRef.current.position.z

    // 1. Check live manual steering input (WASD / Arrow keys / cursor D-pad)
    const input = steerInputRef?.current
    const fwd = input ? (input.forward || 0) : 0
    const right = input ? (input.right || 0) : 0
    const hasManualInput = Math.abs(fwd) > 0.01 || Math.abs(right) > 0.01

    let isMoving = false
    let desiredFacing = facingY

    if (hasManualInput) {
      // Cancel click-to-walk goal and stand up if sitting/lying
      if (activeGoalRef.current) {
        activeGoalRef.current = null
      }
      if (pose !== 'stand' && pose !== 'walk') {
        onManualMove?.()
      }

      // Compute camera-relative horizontal basis
      camera.getWorldDirection(FORWARD_VEC)
      FORWARD_VEC.y = 0
      if (FORWARD_VEC.lengthSq() < 0.0001) {
        FORWARD_VEC.set(0, 0, -1)
      }
      FORWARD_VEC.normalize()
      RIGHT_VEC.crossVectors(FORWARD_VEC, UP_VEC).normalize()

      const moveX = FORWARD_VEC.x * fwd + RIGHT_VEC.x * right
      const moveZ = FORWARD_VEC.z * fwd + RIGHT_VEC.z * right
      const mag = Math.hypot(moveX, moveZ)
      if (mag > 0.01) {
        const speed = input?.sprint ? 3.55 : 2.35
        const nx = moveX / mag
        const nz = moveZ / mag
        rootRef.current.position.x += nx * speed * dt
        rootRef.current.position.z += nz * speed * dt
        desiredFacing = Math.atan2(nx, nz)
        rootRef.current.rotation.y +=
          normalizeAngleDiff(desiredFacing, rootRef.current.rotation.y) * Math.min(1, dt * 11)
        isMoving = true
      }
    } else if (activeGoalRef.current) {
      // 2. Smooth click-to-walk / scripted furniture approach
      const gx = activeGoalRef.current[0]
      const gz = activeGoalRef.current[2]
      const dx = gx - rootRef.current.position.x
      const dz = gz - rootRef.current.position.z
      const dist = Math.hypot(dx, dz)

      if (dist > 0.08) {
        const step = Math.min(dist, dt * 2.45)
        rootRef.current.position.x += (dx / dist) * step
        rootRef.current.position.z += (dz / dist) * step
        const moveAngle = Math.atan2(dx, dz)
        rootRef.current.rotation.y +=
          normalizeAngleDiff(moveAngle, rootRef.current.rotation.y) * Math.min(1, dt * 10)
        isMoving = true
      } else {
        activeGoalRef.current = null
        if (!arrivedNotifiedRef.current) {
          arrivedNotifiedRef.current = true
          onTargetReached?.()
        }
        rootRef.current.rotation.y += normalizeAngleDiff(facingY, rootRef.current.rotation.y) * k
      }
    } else if (pose === 'sit' || pose === 'lie' || pose === 'reach') {
      // Rotate smoothly to face the piece / recline orientation
      rootRef.current.rotation.y += normalizeAngleDiff(facingY, rootRef.current.rotation.y) * k
    }

    // Solid furniture & wall collision resolution (skip ONLY while sitting or lying down)
    if (pose !== 'lie' && pose !== 'sit') {
      const resolved = resolveAvatarCollisions(
        rootRef.current.position.x,
        rootRef.current.position.z,
        colliders,
        roomBounds,
        AVATAR_RADIUS,
      )
      rootRef.current.position.x = resolved.x
      rootRef.current.position.z = resolved.z
    }

    const curX = rootRef.current.position.x
    const curZ = rootRef.current.position.z
    const deltaX = curX - prevX
    const deltaZ = curZ - prevZ
    const actualMove = Math.hypot(deltaX, deltaZ)

    // If walking toward a clicked point and blocked flush against a desk/chair/bed,
    // stop cleanly after a brief beat instead of jogging in place into the obstacle!
    if (activeGoalRef.current && !hasManualInput) {
      if (actualMove < 0.004) {
        stuckTimeRef.current += dt
        if (stuckTimeRef.current > 0.24) {
          activeGoalRef.current = null
          stuckTimeRef.current = 0
          if (!arrivedNotifiedRef.current) {
            arrivedNotifiedRef.current = true
            onTargetReached?.()
          }
          isMoving = false
        }
      } else {
        stuckTimeRef.current = 0
      }
    } else {
      stuckTimeRef.current = 0
    }

    if (avatarPosRef) {
      avatarPosRef.current = {
        x: curX,
        y: 0,
        z: curZ,
        facingY: rootRef.current.rotation.y,
      }
    }

    if ((Math.abs(deltaX) > 0.0001 || Math.abs(deltaZ) > 0.0001) && onMoveDelta) {
      onMoveDelta(deltaX, deltaZ, curX, curZ)
    }

    // Subtle animated floor reticle while walking to a cursor-clicked spot
    if (markerRef.current) {
      if (activeGoalRef.current && pose === 'stand') {
        markerRef.current.visible = true
        markerRef.current.position.set(activeGoalRef.current[0], 0.02, activeGoalRef.current[2])
        const pulse = 0.88 + Math.sin(t * 5.2) * 0.14
        markerRef.current.scale.set(pulse, pulse, 1)
      } else {
        markerRef.current.visible = false
      }
    }

    const activePose = isMoving ? 'walk' : pose

    // Root vertical & recline transform
    let targetBodyY = 0
    let targetBodyRotX = 0
    if (activePose === 'sit') {
      targetBodyY = seatHeight - 0.86
      targetBodyRotX = 0
    } else if (activePose === 'lie') {
      targetBodyY = bedHeight + 0.14
      targetBodyRotX = -Math.PI / 2 // Recline flat on mattress
    }
    bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, k)
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, targetBodyRotX, k)

    // Torso breathing
    if (torsoRef.current) {
      torsoRef.current.position.y = 1.18 + Math.sin(t * 2.1) * 0.005
    }

    // Head subtle look
    if (headRef.current) {
      const yaw =
        activePose === 'stand'
          ? Math.sin(t * 0.65) * 0.1
          : activePose === 'reach'
            ? 0.05
            : 0
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, yaw, k)
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        activePose === 'lie' ? 0.16 : 0,
        k,
      )
    }

    // Legs & Knees
    const strideFreq = input?.sprint ? 10.0 : 7.8
    const walkStride = activePose === 'walk' ? Math.sin(t * strideFreq) * 0.44 : 0
    const legRotX =
      activePose === 'sit' ? -Math.PI * 0.47 : activePose === 'walk' ? walkStride : 0
    const legRotXR =
      activePose === 'sit' ? -Math.PI * 0.47 : activePose === 'walk' ? -walkStride : 0
    const shinRotX = activePose === 'sit' ? Math.PI * 0.47 : 0

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legRotX, k)
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, legRotXR, k)
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, shinRotX, k)
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, shinRotX, k)
    }

    // Arms
    let lArmX = 0.04
    let rArmX = 0.04
    let rElbowX = -0.15
    if (activePose === 'walk') {
      lArmX = -walkStride * 0.65
      rArmX = walkStride * 0.65
      rElbowX = -0.25
    } else if (activePose === 'sit') {
      lArmX = -0.35
      rArmX = -0.35
      rElbowX = -0.68
    } else if (activePose === 'lie') {
      lArmX = -0.08
      rArmX = -0.08
      rElbowX = -0.25
    } else if (activePose === 'reach') {
      rArmX = -1.25
      rElbowX = -0.22 + Math.sin(t * 2.5) * 0.08
    }

    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, k)
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, k)
    }
    if (rightForearmRef.current) {
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        rElbowX,
        k,
      )
    }
  })

  return (
    <>
      {/* Destination reticle ring on floor when walking via cursor click */}
      <mesh
        ref={markerRef}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        material={mats.marker}
      >
        <ringGeometry args={[0.16, 0.24, 32]} />
      </mesh>

      <group ref={rootRef} name="aureva-room-visitor-avatar">
        <group ref={bodyRef}>
          {/* Left Leg + Knee Pivot */}
          <group ref={leftLegRef} position={[-0.1, 0.86, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow material={mats.trousers}>
              <cylinderGeometry args={[0.075, 0.064, 0.42, 12]} />
            </mesh>
            <group ref={leftShinRef} position={[0, -0.4, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow material={mats.trousers}>
                <cylinderGeometry args={[0.062, 0.052, 0.42, 12]} />
              </mesh>
              <RoundedBox args={[0.095, 0.06, 0.22]} radius={0.018} position={[0, -0.43, 0.05]} castShadow material={mats.shoes} />
            </group>
          </group>

          {/* Right Leg + Knee Pivot */}
          <group ref={rightLegRef} position={[0.1, 0.86, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow material={mats.trousers}>
              <cylinderGeometry args={[0.075, 0.064, 0.42, 12]} />
            </mesh>
            <group ref={rightShinRef} position={[0, -0.4, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow material={mats.trousers}>
                <cylinderGeometry args={[0.062, 0.052, 0.42, 12]} />
              </mesh>
              <RoundedBox args={[0.095, 0.06, 0.22]} radius={0.018} position={[0, -0.43, 0.05]} castShadow material={mats.shoes} />
            </group>
          </group>

          {/* Pelvis */}
          <RoundedBox args={[0.3, 0.14, 0.19]} radius={0.04} position={[0, 0.88, 0]} castShadow material={mats.trousers} />

          {/* Upper Body */}
          <group ref={torsoRef} position={[0, 1.18, 0]}>
            <RoundedBox args={[0.39, 0.54, 0.21]} radius={0.05} position={[0, 0.02, 0]} castShadow material={mats.jacket} />
            <mesh position={[0, 0.08, 0.092]} material={mats.shirt}>
              <boxGeometry args={[0.125, 0.4, 0.04]} />
            </mesh>
            {/* Neck */}
            <mesh position={[0, 0.33, 0]} material={mats.skin}>
              <cylinderGeometry args={[0.052, 0.06, 0.1, 12]} />
            </mesh>
            {/* Head */}
            <group ref={headRef} position={[0, 0.45, 0]}>
              <mesh castShadow scale={[0.92, 1.06, 0.96]} material={mats.skin}>
                <sphereGeometry args={[0.11, 18, 18]} />
              </mesh>
              <mesh position={[0, 0.042, -0.015]} scale={[0.95, 0.84, 1.0]} material={mats.hair}>
                <sphereGeometry args={[0.112, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
              <mesh position={[-0.034, 0.01, 0.098]} material={mats.eye}>
                <sphereGeometry args={[0.0085, 8, 8]} />
              </mesh>
              <mesh position={[0.034, 0.01, 0.098]} material={mats.eye}>
                <sphereGeometry args={[0.0085, 8, 8]} />
              </mesh>
            </group>

            {/* Left Arm */}
            <group ref={leftArmRef} position={[-0.24, 0.23, 0]}>
              <mesh position={[0, -0.24, 0]} castShadow material={mats.jacket}>
                <cylinderGeometry args={[0.052, 0.04, 0.48, 12]} />
              </mesh>
              <mesh position={[0, -0.5, 0]} material={mats.skin}>
                <sphereGeometry args={[0.036, 10, 10]} />
              </mesh>
            </group>

            {/* Right Arm + Forearm Pivot */}
            <group ref={rightArmRef} position={[0.24, 0.23, 0]}>
              <mesh position={[0, -0.13, 0]} castShadow material={mats.jacket}>
                <cylinderGeometry args={[0.052, 0.045, 0.26, 12]} />
              </mesh>
              <group ref={rightForearmRef} position={[0, -0.26, 0]}>
                <mesh position={[0, -0.12, 0]} castShadow material={mats.jacket}>
                  <cylinderGeometry args={[0.043, 0.036, 0.24, 12]} />
                </mesh>
                <mesh position={[0, -0.26, 0]} material={mats.skin}>
                  <sphereGeometry args={[0.036, 10, 10]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  )
}
