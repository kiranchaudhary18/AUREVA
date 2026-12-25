import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import { RoundedBox, useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CHARACTER_STATES, CONSULTANT_CONFIG } from '../../constants/characterConfig'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { useCharacterAnimationController } from './CharacterAnimationController'

class CharacterErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Gracefully fall back to articulated smart-casual consultant figure
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null
    }
    return this.props.children
  }
}

/**
 * Loads a real commercially licensed rigged GLB/GLTF character and binds its
 * actual animation clips via CharacterAnimationController.
 */
function RiggedGLTFCharacter({
  url,
  animationState = CHARACTER_STATES.IDLE,
  onReady,
}) {
  const groupRef = useRef(null)
  const { scene, animations } = useGLTF(url)

  const clonedScene = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
    })
    return copy
  }, [scene])

  const morphTargetNames = useMemo(() => {
    const found = []
    clonedScene.traverse((child) => {
      if (child.isMesh && child.morphTargetDictionary) {
        found.push(...Object.keys(child.morphTargetDictionary))
      }
    })
    return Array.from(new Set(found))
  }, [clonedScene])

  const { actions, names } = useAnimations(animations, groupRef)

  const { hasRealClip, availableClips } = useCharacterAnimationController({
    actions,
    names,
    state: animationState,
  })

  useEffect(() => {
    onReady?.({
      source: 'gltf',
      hasRealClip,
      availableClips,
      morphTargetNames,
    })
  }, [onReady, hasRealClip, availableClips, morphTargetNames])

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  )
}

/**
 * Tasteful, realistically proportioned (~1.76m) articulated male smart-casual
 * fallback consultant rendered cleanly in AUREVA's cream/beige/walnut/charcoal palette
 * while no external rigged GLB character file is present in `/public/models/characters/`.
 */
export function ProceduralConsultantMesh({
  animationState = CHARACTER_STATES.IDLE,
  onReady,
}) {
  const torsoRef = useRef(null)
  const headRef = useRef(null)
  const rightUpperArmRef = useRef(null)
  const rightForearmRef = useRef(null)
  const leftUpperArmRef = useRef(null)
  const leftForearmRef = useRef(null)
  const leftLegRef = useRef(null)
  const rightLegRef = useRef(null)
  const stateStartRef = useRef(0)

  const p = CONSULTANT_CONFIG.wardrobePalette

  const materials = useMemo(() => {
    const mk = (color, roughness = 0.82, metalness = 0.02) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness })
    return {
      blazer: mk(p.blazer, 0.84, 0.01),
      lapel: mk(p.lapel, 0.78, 0.02),
      shirt: mk(p.shirt, 0.88, 0.0),
      trousers: mk(p.trousers, 0.86, 0.02),
      shoes: mk(p.shoes, 0.48, 0.08),
      skin: mk(p.skin, 0.74, 0.0), // Natural matte warm skin (never plastic-glossy)
      hair: mk(p.hair, 0.88, 0.02),
      watch: mk(p.watch, 0.28, 0.8),
      eye: mk('#241D18', 0.3, 0.1),
    }
  }, [p])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m?.dispose?.())
    }
  }, [materials])

  useEffect(() => {
    stateStartRef.current = performance.now() / 1000
    onReady?.({ source: 'procedural-fallback', hasRealClip: false, availableClips: [] })
  }, [animationState, onReady])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const lerpSpeed = prefersReducedMotion() ? 1 : 6.5 * dt

    if (torsoRef.current) {
      // Natural gentle breathing rhythm
      const breath = prefersReducedMotion() ? 0 : Math.sin(t * 1.9) * 0.006
      torsoRef.current.position.y = 1.18 + breath
      const targetLean =
        animationState === CHARACTER_STATES.GREETING
          ? 0.035
          : animationState === CHARACTER_STATES.TALKING
            ? Math.sin(t * 1.4) * 0.02
            : 0
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        prefersReducedMotion() ? 0 : targetLean,
        lerpSpeed,
      )
    }

    if (headRef.current) {
      const targetPitch =
        animationState === CHARACTER_STATES.GREETING
          ? Math.sin(t * 2.6) * 0.045 + 0.03
          : animationState === CHARACTER_STATES.TALKING
            ? Math.sin(t * 3.1) * 0.04
            : animationState === CHARACTER_STATES.LISTENING
              ? Math.sin(t * 1.1) * 0.02 + 0.025
              : animationState === CHARACTER_STATES.THINKING
                ? -0.04 + Math.sin(t * 0.9) * 0.015
                : animationState === CHARACTER_STATES.FAREWELL
                  ? 0.04
                  : Math.sin(t * 0.7) * 0.015
      const targetYaw =
        animationState === CHARACTER_STATES.TALKING ||
        animationState === CHARACTER_STATES.GESTURING
          ? Math.sin(t * 1.35) * 0.065
          : animationState === CHARACTER_STATES.THINKING
            ? 0.08
            : animationState === CHARACTER_STATES.LISTENING
              ? Math.sin(t * 0.55) * 0.02
              : Math.sin(t * 0.45) * 0.035
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        prefersReducedMotion() ? 0 : targetPitch,
        lerpSpeed,
      )
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        prefersReducedMotion() ? 0 : targetYaw,
        lerpSpeed,
      )
    }

    if (rightUpperArmRef.current && rightForearmRef.current) {
      let rShoulderZ = -0.1
      let rShoulderX = 0.04
      let rElbowX = -0.18

      if (
        animationState === CHARACTER_STATES.GREETING ||
        animationState === CHARACTER_STATES.FAREWELL
      ) {
        // Warm open-hand welcoming/farewell wave
        const wave = prefersReducedMotion() ? 0 : Math.sin(t * 4.4) * 0.14
        rShoulderZ = -0.58 + wave * 0.4
        rShoulderX = -0.82
        rElbowX = -0.95 + wave
      } else if (animationState === CHARACTER_STATES.THINKING) {
        rShoulderZ = -0.18
        rShoulderX = -0.55
        rElbowX = -1.25
      } else if (animationState === CHARACTER_STATES.LISTENING) {
        rShoulderZ = -0.12
        rShoulderX = -0.06
        rElbowX = -0.26
      } else if (
        animationState === CHARACTER_STATES.TALKING ||
        animationState === CHARACTER_STATES.GESTURING
      ) {
        const gest = prefersReducedMotion() ? 0 : Math.sin(t * 2.8) * 0.12
        rShoulderZ = -0.22
        rShoulderX = -0.36 + gest * 0.6
        rElbowX = -0.78 + gest
      } else if (animationState === CHARACTER_STATES.WALKING && !prefersReducedMotion()) {
        rShoulderX = Math.sin(t * 5.2) * 0.3
        rElbowX = -0.24
      }

      rightUpperArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightUpperArmRef.current.rotation.z,
        rShoulderZ,
        lerpSpeed,
      )
      rightUpperArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightUpperArmRef.current.rotation.x,
        rShoulderX,
        lerpSpeed,
      )
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        rElbowX,
        lerpSpeed,
      )
    }

    if (leftUpperArmRef.current && leftForearmRef.current) {
      let lShoulderX = 0.04
      let lElbowX = -0.16
      if (animationState === CHARACTER_STATES.TALKING && !prefersReducedMotion()) {
        lShoulderX = -0.24 + Math.cos(t * 2.3) * 0.08
        lElbowX = -0.62
      } else if (animationState === CHARACTER_STATES.WALKING && !prefersReducedMotion()) {
        lShoulderX = -Math.sin(t * 5.2) * 0.3
        lElbowX = -0.22
      }
      leftUpperArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftUpperArmRef.current.rotation.x,
        lShoulderX,
        lerpSpeed,
      )
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftForearmRef.current.rotation.x,
        lElbowX,
        lerpSpeed,
      )
    }

    if (leftLegRef.current && rightLegRef.current) {
      const stride =
        animationState === CHARACTER_STATES.WALKING && !prefersReducedMotion()
          ? Math.sin(t * 5.2) * 0.28
          : 0
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        stride,
        lerpSpeed,
      )
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        -stride,
        lerpSpeed,
      )
    }
  })

  // Total height ~1.76m (shoes at y=0, crown of head ~1.76m)
  return (
    <group name="aureva-consultant-articulated-figure">
      {/* === LEGS & TAILORED TROUSERS === */}
      <group ref={leftLegRef} position={[-0.1, 0.88, 0]}>
        <mesh position={[0, -0.42, 0]} castShadow receiveShadow material={materials.trousers}>
          <cylinderGeometry args={[0.082, 0.06, 0.82, 16]} />
        </mesh>
        <RoundedBox
          args={[0.1, 0.068, 0.24]}
          radius={0.02}
          smoothness={2}
          position={[0, -0.845, 0.055]}
          castShadow
          material={materials.shoes}
        />
      </group>
      <group ref={rightLegRef} position={[0.1, 0.88, 0]}>
        <mesh position={[0, -0.42, 0]} castShadow receiveShadow material={materials.trousers}>
          <cylinderGeometry args={[0.082, 0.06, 0.82, 16]} />
        </mesh>
        <RoundedBox
          args={[0.1, 0.068, 0.24]}
          radius={0.02}
          smoothness={2}
          position={[0, -0.845, 0.055]}
          castShadow
          material={materials.shoes}
        />
      </group>

      {/* Pelvis / Waist Anchor */}
      <RoundedBox
        args={[0.32, 0.14, 0.2]}
        radius={0.04}
        smoothness={2}
        position={[0, 0.89, 0]}
        castShadow
        material={materials.trousers}
      />

      {/* === UPPER BODY (Torso, Smart-Casual Blazer, Neck, Head & Articulated Arms) === */}
      <group ref={torsoRef} position={[0, 1.18, 0]}>
        {/* Blazer Jacket Torso */}
        <RoundedBox
          args={[0.42, 0.56, 0.22]}
          radius={0.055}
          smoothness={3}
          position={[0, 0.02, 0]}
          castShadow
          receiveShadow
          material={materials.blazer}
        />

        {/* Cream Linen Shirt Front V-Panel */}
        <mesh position={[0, 0.08, 0.095]} material={materials.shirt}>
          <boxGeometry args={[0.135, 0.42, 0.045]} />
        </mesh>

        {/* Subtle Tailored Deep Walnut Lapels */}
        <mesh position={[-0.088, 0.14, 0.105]} rotation={[0, 0, -0.14]} material={materials.lapel}>
          <boxGeometry args={[0.055, 0.3, 0.028]} />
        </mesh>
        <mesh position={[0.088, 0.14, 0.105]} rotation={[0, 0, 0.14]} material={materials.lapel}>
          <boxGeometry args={[0.055, 0.3, 0.028]} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.34, 0]} castShadow material={materials.skin}>
          <cylinderGeometry args={[0.056, 0.064, 0.11, 14]} />
        </mesh>

        {/* === HEAD & FACE === */}
        <group ref={headRef} position={[0, 0.47, 0.01]}>
          <mesh castShadow receiveShadow material={materials.skin} scale={[0.92, 1.08, 0.96]}>
            <sphereGeometry args={[0.115, 22, 22]} />
          </mesh>
          {/* Neat Sculpted Short Hair Cap */}
          <mesh position={[0, 0.045, -0.015]} scale={[0.96, 0.85, 1.0]} material={materials.hair}>
            <sphereGeometry args={[0.116, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          </mesh>
          {/* Subtle Eyes */}
          <mesh position={[-0.036, 0.01, 0.102]} material={materials.eye}>
            <sphereGeometry args={[0.009, 10, 10]} />
          </mesh>
          <mesh position={[0.036, 0.01, 0.102]} material={materials.eye}>
            <sphereGeometry args={[0.009, 10, 10]} />
          </mesh>
          {/* Subtle Warm Ears */}
          <mesh position={[-0.102, 0, 0]} scale={[0.45, 0.9, 0.7]} material={materials.skin}>
            <sphereGeometry args={[0.024, 10, 10]} />
          </mesh>
          <mesh position={[0.102, 0, 0]} scale={[0.45, 0.9, 0.7]} material={materials.skin}>
            <sphereGeometry args={[0.024, 10, 10]} />
          </mesh>
          {/* Subtle Nose Bridge */}
          <mesh position={[0, -0.012, 0.112]} scale={[0.7, 1.2, 0.8]} material={materials.skin}>
            <sphereGeometry args={[0.013, 10, 10]} />
          </mesh>
        </group>

        {/* === LEFT ARM (Relaxed with subtle wristwatch) === */}
        <group ref={leftUpperArmRef} position={[-0.255, 0.24, 0]}>
          <mesh position={[0, -0.145, 0]} castShadow material={materials.blazer}>
            <cylinderGeometry args={[0.056, 0.048, 0.28, 14]} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.125, 0]} castShadow material={materials.blazer}>
              <cylinderGeometry args={[0.046, 0.038, 0.24, 12]} />
            </mesh>
            {/* Subtle Brushed Brass Watch Cuff */}
            <mesh position={[0, -0.225, 0]} material={materials.watch}>
              <cylinderGeometry args={[0.041, 0.041, 0.022, 12]} />
            </mesh>
            <mesh position={[0, -0.275, 0.005]} scale={[0.85, 1.15, 0.55]} material={materials.skin}>
              <sphereGeometry args={[0.038, 12, 12]} />
            </mesh>
          </group>
        </group>

        {/* === RIGHT ARM (Primary Greeting & Conversational Gesture Arm) === */}
        <group ref={rightUpperArmRef} position={[0.255, 0.24, 0]}>
          <mesh position={[0, -0.145, 0]} castShadow material={materials.blazer}>
            <cylinderGeometry args={[0.056, 0.048, 0.28, 14]} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.125, 0]} castShadow material={materials.blazer}>
              <cylinderGeometry args={[0.046, 0.038, 0.24, 12]} />
            </mesh>
            <mesh position={[0, -0.275, 0.005]} scale={[0.85, 1.15, 0.55]} material={materials.skin}>
              <sphereGeometry args={[0.038, 12, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

/**
 * Reusable GLTF/GLB character model loader with automatic fallback to the
 * articulated smart-casual consultant figure when no GLB is bundled or loading fails.
 */
export function CharacterModel({
  modelPath = null,
  animationState = CHARACTER_STATES.IDLE,
  scale = [1, 1, 1],
  onReady,
}) {
  const fallback = (
    <ProceduralConsultantMesh
      animationState={animationState}
      onReady={onReady}
    />
  )

  return (
    <group scale={scale} name="character-model-root">
      {modelPath ? (
        <CharacterErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <RiggedGLTFCharacter
              url={modelPath}
              animationState={animationState}
              onReady={onReady}
            />
          </Suspense>
        </CharacterErrorBoundary>
      ) : (
        fallback
      )}
    </group>
  )
}
