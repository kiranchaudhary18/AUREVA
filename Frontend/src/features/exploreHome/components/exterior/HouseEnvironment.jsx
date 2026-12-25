import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { prefersReducedMotion } from '../../utils/webglSupport'

function ArchitecturalTree({ position, scale = 1, materials, seed = 0 }) {
  const canopyRef = useRef(null)

  useFrame((state) => {
    if (!canopyRef.current || prefersReducedMotion()) return
    const t = state.clock.elapsedTime + seed * 1.7
    canopyRef.current.rotation.z = Math.sin(t * 0.55) * 0.022
    canopyRef.current.rotation.x = Math.cos(t * 0.42) * 0.015
  })

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow material={materials.bark}>
        <cylinderGeometry args={[0.11, 0.16, 2.1, 10]} />
      </mesh>
      <group ref={canopyRef} position={[0, 2.15, 0]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow material={materials.foliageDark}>
          <dodecahedronGeometry args={[1.05, 1]} />
        </mesh>
        <mesh position={[0.45, 0.85, 0.25]} castShadow material={materials.foliageLight}>
          <dodecahedronGeometry args={[0.68, 1]} />
        </mesh>
        <mesh position={[-0.4, 0.72, -0.2]} castShadow material={materials.foliageDark}>
          <dodecahedronGeometry args={[0.62, 1]} />
        </mesh>
      </group>
    </group>
  )
}

function ShrubCluster({ position, radius = 0.55, materials }) {
  return (
    <group position={position}>
      <mesh position={[0, radius * 0.55, 0]} castShadow receiveShadow material={materials.foliageDark}>
        <dodecahedronGeometry args={[radius, 1]} />
      </mesh>
      <mesh position={[radius * 0.45, radius * 0.42, radius * 0.2]} castShadow material={materials.foliageLight}>
        <dodecahedronGeometry args={[radius * 0.65, 1]} />
      </mesh>
    </group>
  )
}

function PathBollard({ position, materials }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.34, 0]} castShadow material={materials.charcoal}>
        <boxGeometry args={[0.11, 0.68, 0.11]} />
      </mesh>
      <mesh position={[0, 0.56, 0]} material={materials.warmGlow}>
        <boxGeometry args={[0.125, 0.08, 0.125]} />
      </mesh>
    </group>
  )
}

/**
 * Grounded architectural plot, stone stepping-slab pathway, sculpted garden landscaping,
 * warm bollards, and optional shallow reflective courtyard basin (Luxury Villa).
 */
export function HouseEnvironment({ config, materials }) {
  const { footprint, entrance, treePositions = [], shrubPositions = [], bollards = [] } = config
  const facadeZ = footprint.depth / 2
  const stepsEndZ = facadeZ + entrance.porchDepth + entrance.stepsCount * 0.42
  const pathCount = 5
  const lawnW = footprint.width + 10.5
  const lawnD = footprint.depth + 11.5

  const waterRef = useRef(null)
  useFrame((state) => {
    if (!waterRef.current || prefersReducedMotion()) return
    waterRef.current.material.opacity = 0.78 + Math.sin(state.clock.elapsedTime * 1.1) * 0.05
  })

  return (
    <group name="house-environment">
      {/* Seamless warm horizon ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow material={materials.ground}>
        <planeGeometry args={[180, 180]} />
      </mesh>

      {/* Landscaped Garden Lawn Apron */}
      <mesh position={[0, 0.005, 1.5]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[lawnW, 0.03, lawnD]} />
      </mesh>

      {/* Stone Plot Border Curb */}
      <mesh position={[0, 0.02, 1.5]} receiveShadow material={materials.stoneFloor}>
        <boxGeometry args={[lawnW + 0.45, 0.025, lawnD + 0.45]} />
      </mesh>
      {/* Keep inner lawn sitting cleanly above border */}
      <mesh position={[0, 0.026, 1.5]} receiveShadow material={materials.lawn}>
        <boxGeometry args={[lawnW - 0.1, 0.02, lawnD - 0.1]} />
      </mesh>

      {/* Entrance Approach Stone Slab Walkway */}
      {Array.from({ length: pathCount }).map((_, idx) => {
        const z = stepsEndZ + 0.65 + idx * 1.05
        return (
          <mesh
            key={`paver-${idx}`}
            position={[entrance.x, 0.045, z]}
            receiveShadow
            castShadow
            material={materials.stoneFloor}
          >
            <boxGeometry args={[entrance.porchWidth * 0.72, 0.055, 0.82]} />
          </mesh>
        )
      })}

      {/* Architectural Entry Planter Boxes */}
      {[-1, 1].map((side) => (
        <group
          key={`planter-${side}`}
          position={[side * (entrance.porchWidth / 2 + 0.55), 0.24, facadeZ + 0.75]}
        >
          <mesh castShadow receiveShadow material={materials.plasterAccent}>
            <boxGeometry args={[0.92, 0.46, 0.92]} />
          </mesh>
          <mesh position={[0, 0.35, 0]} castShadow material={materials.foliageDark}>
            <dodecahedronGeometry args={[0.38, 1]} />
          </mesh>
        </group>
      ))}

      {/* Optional Reflective Courtyard Water Basin (Luxury Villa) */}
      {config.hasWaterFeature && (
        <group position={[-5.4, 0.06, facadeZ + 3.2]} name="villa-water-basin">
          <mesh receiveShadow castShadow material={materials.stoneStep}>
            <boxGeometry args={[4.4, 0.12, 2.3]} />
          </mesh>
          <mesh ref={waterRef} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.water}>
            <planeGeometry args={[4.05, 1.95]} />
          </mesh>
        </group>
      )}

      {/* Sculpted Architectural Trees with Subtle Wind Sway */}
      {treePositions.map(([tx, tz, sc], idx) => (
        <ArchitecturalTree
          key={`tree-${idx}`}
          position={[tx, 0, tz]}
          scale={sc}
          seed={idx}
          materials={materials}
        />
      ))}

      {/* Garden Shrub Clusters */}
      {shrubPositions.map(([sx, sz, rad], idx) => (
        <ShrubCluster
          key={`shrub-${idx}`}
          position={[sx, 0.02, sz]}
          radius={rad}
          materials={materials}
        />
      ))}

      {/* Warm Exterior Pathway Bollard Lights */}
      {bollards.map(([bx, bz], idx) => (
        <PathBollard
          key={`bollard-${idx}`}
          position={[bx, 0.02, bz]}
          materials={materials}
        />
      ))}
    </group>
  )
}
