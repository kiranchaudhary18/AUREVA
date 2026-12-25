import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import { RoundedBox, useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CHARACTER_STATES } from '../../constants/characterConfig'
import { FAMILY_STATES } from '../../constants/familyConfig'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { useCharacterAnimationController } from './CharacterAnimationController'

class FamilyModelErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Gracefully render articulated fallback figure
  }

  render() {
    if (this.state.hasError) return this.props.fallback || null
    return this.props.children
  }
}

function RiggedFamilyGLTF({ url, state, onReady }) {
  const groupRef = useRef(null)
  const { scene, animations } = useGLTF(url)

  const cloned = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
    })
    return copy
  }, [scene])

  const { actions, names } = useAnimations(animations, groupRef)
  const mappedState =
    state === FAMILY_STATES.GREETING
      ? CHARACTER_STATES.GREETING
      : state === FAMILY_STATES.SERVING
        ? CHARACTER_STATES.GESTURING
        : CHARACTER_STATES.IDLE

  const { hasRealClip, availableClips } = useCharacterAnimationController({
    actions,
    names,
    state: mappedState,
  })

  useEffect(() => {
    onReady?.({ source: 'gltf', hasRealClip, availableClips })
  }, [onReady, hasRealClip, availableClips])

  return (
    <group ref={groupRef}>
      <primitive object={cloned} />
    </group>
  )
}

/**
 * Standing woman family host in understated warm Indian home attire
 * (cotton cream kurta with subtle walnut trim & softly draped dupatta).
 */
function ProceduralWomanHost({ palette, state }) {
  const torsoRef = useRef(null)
  const headRef = useRef(null)
  const rightArmRef = useRef(null)
  const leftArmRef = useRef(null)

  const mats = useMemo(() => {
    const mk = (color, roughness = 0.86) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.01 })
    return {
      kurta: mk(palette.kurta, 0.88),
      border: mk(palette.border, 0.82),
      dupatta: mk(palette.dupatta, 0.86),
      trousers: mk(palette.trousers, 0.88),
      skin: mk(palette.skin, 0.74),
      hair: mk(palette.hair, 0.9),
      eye: mk('#241B16', 0.35),
      sandal: mk('#5B4332', 0.55),
    }
  }, [palette])

  useEffect(() => {
    return () => Object.values(mats).forEach((m) => m?.dispose?.())
  }, [mats])

  useFrame((clockState, delta) => {
    const t = clockState.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const speed = prefersReducedMotion() ? 1 : 5.5 * dt

    if (torsoRef.current) {
      torsoRef.current.position.y =
        1.12 + (prefersReducedMotion() ? 0 : Math.sin(t * 1.7 + 0.8) * 0.005)
    }

    if (headRef.current) {
      const yaw =
        prefersReducedMotion()
          ? 0
          : state === FAMILY_STATES.GREETING
            ? Math.sin(t * 1.4) * 0.05
            : Math.sin(t * 0.55 + 1.2) * 0.04
      const pitch =
        prefersReducedMotion()
          ? 0
          : state === FAMILY_STATES.GREETING
            ? 0.04 + Math.sin(t * 2.2) * 0.03
            : Math.sin(t * 0.65) * 0.015
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, yaw, speed)
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, pitch, speed)
    }

    if (rightArmRef.current && leftArmRef.current) {
      // Namaste-inspired warm welcoming fold on greeting, relaxed posture on idle
      const rX =
        state === FAMILY_STATES.GREETING
          ? -0.82
          : state === FAMILY_STATES.SERVING
            ? -0.58
            : -0.14
      const rZ = state === FAMILY_STATES.GREETING ? 0.34 : -0.1
      const lX =
        state === FAMILY_STATES.GREETING
          ? -0.82
          : state === FAMILY_STATES.SERVING
            ? -0.58
            : -0.12
      const lZ = state === FAMILY_STATES.GREETING ? -0.34 : 0.1

      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rX, speed)
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rZ, speed)
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lX, speed)
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lZ, speed)
    }
  })

  return (
    <group name="family-host-woman-figure">
      {/* Straight Trousers & Sandals */}
      {[-0.085, 0.085].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow material={mats.trousers}>
            <cylinderGeometry args={[0.068, 0.048, 0.68, 14]} />
          </mesh>
          <RoundedBox
            args={[0.082, 0.042, 0.19]}
            radius={0.015}
            position={[0, 0.022, 0.04]}
            castShadow
            material={mats.sandal}
          />
        </group>
      ))}

      {/* Lower Kurta Skirt Panel with Subtle Border */}
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow material={mats.kurta}>
        <cylinderGeometry args={[0.17, 0.23, 0.62, 18]} />
      </mesh>
      <mesh position={[0, 0.38, 0]} material={mats.border}>
        <cylinderGeometry args={[0.228, 0.232, 0.032, 18]} />
      </mesh>

      {/* Upper Body */}
      <group ref={torsoRef} position={[0, 1.12, 0]}>
        <RoundedBox
          args={[0.34, 0.44, 0.19]}
          radius={0.05}
          smoothness={3}
          castShadow
          receiveShadow
          material={mats.kurta}
        />

        {/* Softly Draped Walnut Dupatta across left shoulder & chest */}
        <mesh position={[-0.03, 0.02, 0.1]} rotation={[0, 0, -0.52]} material={mats.dupatta}>
          <boxGeometry args={[0.13, 0.56, 0.026]} />
        </mesh>
        <mesh position={[-0.12, 0.22, -0.02]} rotation={[0.2, 0, 0]} material={mats.dupatta}>
          <boxGeometry args={[0.11, 0.16, 0.2]} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.27, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.046, 0.054, 0.1, 14]} />
        </mesh>

        {/* Head & Neat Tied Low-Bun Hair */}
        <group ref={headRef} position={[0, 0.4, 0.01]}>
          <mesh castShadow material={mats.skin} scale={[0.9, 1.06, 0.94]}>
            <sphereGeometry args={[0.105, 20, 20]} />
          </mesh>
          <mesh position={[0, 0.04, -0.015]} scale={[0.98, 0.88, 1.0]} material={mats.hair}>
            <sphereGeometry args={[0.108, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
          </mesh>
          <mesh position={[0, 0.01, -0.115]} material={mats.hair}>
            <sphereGeometry args={[0.055, 14, 14]} />
          </mesh>
          <mesh position={[-0.032, 0.008, 0.095]} material={mats.eye}>
            <sphereGeometry args={[0.008, 8, 8]} />
          </mesh>
          <mesh position={[0.032, 0.008, 0.095]} material={mats.eye}>
            <sphereGeometry args={[0.008, 8, 8]} />
          </mesh>
        </group>

        {/* Arms */}
        <group ref={leftArmRef} position={[-0.21, 0.16, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow material={mats.kurta}>
            <cylinderGeometry args={[0.045, 0.036, 0.34, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0.01]} scale={[0.85, 1.15, 0.55]} material={mats.skin}>
            <sphereGeometry args={[0.032, 10, 10]} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.21, 0.16, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow material={mats.kurta}>
            <cylinderGeometry args={[0.045, 0.036, 0.34, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0.01]} scale={[0.85, 1.15, 0.55]} material={mats.skin}>
            <sphereGeometry args={[0.032, 10, 10]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/**
 * Calm seated elderly family member positioned naturally on the Arlo Sofa cushion
 * (seat height ~0.50m above rug) with soft idle breathing & gentle head movement.
 */
function ProceduralElderSeated({ palette }) {
  const headRef = useRef(null)
  const torsoRef = useRef(null)

  const mats = useMemo(() => {
    const mk = (color, roughness = 0.88) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.01 })
    return {
      kurta: mk(palette.kurta, 0.9),
      shawl: mk(palette.shawl, 0.86),
      trousers: mk(palette.trousers, 0.9),
      skin: mk(palette.skin, 0.76),
      hair: mk(palette.hair, 0.9),
      eye: mk('#241B16', 0.35),
    }
  }, [palette])

  useEffect(() => {
    return () => Object.values(mats).forEach((m) => m?.dispose?.())
  }, [mats])

  useFrame((clockState) => {
    if (prefersReducedMotion()) return
    const t = clockState.clock.elapsedTime
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.81 + Math.sin(t * 1.45) * 0.004
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.4 + 2.1) * 0.05
    }
  })

  return (
    <group name="family-elder-seated-figure">
      {/* Seated Thighs & Lower Legs resting naturally on sofa cushion */}
      {[-0.1, 0.1].map((x) => (
        <group key={x} position={[x, 0.54, 0.04]}>
          <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow material={mats.trousers}>
            <cylinderGeometry args={[0.072, 0.062, 0.36, 12]} />
          </mesh>
          <mesh position={[0, -0.22, 0.32]} castShadow material={mats.trousers}>
            <cylinderGeometry args={[0.06, 0.05, 0.44, 12]} />
          </mesh>
        </group>
      ))}

      {/* Upper Body + Warm Draped Shawl */}
      <group ref={torsoRef} position={[0, 0.81, -0.02]}>
        <RoundedBox
          args={[0.38, 0.48, 0.2]}
          radius={0.05}
          smoothness={3}
          castShadow
          receiveShadow
          material={mats.kurta}
        />
        <mesh position={[0, 0.12, 0.04]} castShadow material={mats.shawl}>
          <boxGeometry args={[0.42, 0.22, 0.22]} />
        </mesh>
        {/* Neck & Head with silver hair */}
        <mesh position={[0, 0.28, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.05, 0.058, 0.09, 12]} />
        </mesh>
        <group ref={headRef} position={[0, 0.41, 0.01]}>
          <mesh castShadow material={mats.skin} scale={[0.92, 1.05, 0.94]}>
            <sphereGeometry args={[0.105, 18, 18]} />
          </mesh>
          <mesh position={[0, 0.04, -0.01]} scale={[0.96, 0.86, 1.0]} material={mats.hair}>
            <sphereGeometry args={[0.106, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
          <mesh position={[-0.032, 0.01, 0.095]} material={mats.eye}>
            <sphereGeometry args={[0.008, 8, 8]} />
          </mesh>
          <mesh position={[0.032, 0.01, 0.095]} material={mats.eye}>
            <sphereGeometry args={[0.008, 8, 8]} />
          </mesh>
        </group>
        {/* Relaxed arms resting near lap */}
        {[-0.22, 0.22].map((ax) => (
          <mesh
            key={ax}
            position={[ax, -0.02, 0.1]}
            rotation={[-0.55, 0, 0]}
            castShadow
            material={mats.kurta}
          >
            <cylinderGeometry args={[0.048, 0.038, 0.34, 10]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/**
 * Reusable family member model loader separate from AUREVARepresentative.
 */
export function FamilyCharacterModel({
  member,
  state = FAMILY_STATES.IDLE,
  onReady,
}) {
  const fallback =
    member.archetype === 'elder' ? (
      <ProceduralElderSeated palette={member.palette} />
    ) : (
      <ProceduralWomanHost palette={member.palette} state={state} />
    )

  return (
    <group scale={member.scale || [1, 1, 1]}>
      {member.modelPath ? (
        <FamilyModelErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <RiggedFamilyGLTF url={member.modelPath} state={state} onReady={onReady} />
          </Suspense>
        </FamilyModelErrorBoundary>
      ) : (
        fallback
      )}
    </group>
  )
}
