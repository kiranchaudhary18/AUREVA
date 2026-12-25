import { useEffect, useMemo, useRef } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { resolveColorHex } from '../../constants/roomStarterFurniture'

function buildPieceMaterials(primaryHex, woodHex = '#684B38', metalHex = '#29251F') {
  return {
    primary: new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.78, metalness: 0.02 }),
    wood: new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.58, metalness: 0.04 }),
    interiorOak: new THREE.MeshStandardMaterial({ color: '#BFA07E', roughness: 0.76, metalness: 0.0 }),
    metal: new THREE.MeshStandardMaterial({ color: metalHex, roughness: 0.35, metalness: 0.55 }),
    accent: new THREE.MeshStandardMaterial({ color: '#EAE2D6', roughness: 0.85, metalness: 0.0 }),
    clothCream: new THREE.MeshStandardMaterial({ color: '#EFE8DC', roughness: 0.9, metalness: 0.0 }),
    clothSage: new THREE.MeshStandardMaterial({ color: '#87917D', roughness: 0.88, metalness: 0.0 }),
    clothWalnut: new THREE.MeshStandardMaterial({ color: '#8E694D', roughness: 0.88, metalness: 0.0 }),
    clothSlate: new THREE.MeshStandardMaterial({ color: '#58606A', roughness: 0.86, metalness: 0.0 }),
    brass: new THREE.MeshStandardMaterial({ color: '#B69564', roughness: 0.3, metalness: 0.82 }),
    glow: new THREE.MeshStandardMaterial({
      color: '#FFF6E6',
      emissive: '#FFE4BA',
      emissiveIntensity: 0.65,
      roughness: 0.25,
    }),
  }
}

const DEFAULT_PRIMARY_BY_SLUG = {
  'arlo-lounge-sofa': '#DFCBB2',
  'cove-outdoor-sofa': '#A9A298',
  'nordic-oak-coffee-table': '#B38A62',
  'terra-console-table': '#B8A996',
  'siena-travertine-console': '#D9CFC0',
  'milo-lounge-chair': '#D8C7B2',
  'haven-accent-chair': '#8B6244',
  'vera-dining-chair': '#DFD5C7',
  'luna-dining-chair': '#D6C8B8',
  'aura-floor-lamp': '#2E2A24',
  'luna-table-lamp': '#EFE8DC',
  'solace-king-bed': '#E6DCCE',
  'kova-nightstand': '#9E7652',
  'haven-bedside-table': '#AD855E',
  'camden-wardrobe': '#8E6848',
  'forma-dining-table': '#7A543B',
  'elara-sideboard': '#8A6244',
  'atlas-office-desk': '#8A6244',
  'oslo-bookshelf': '#A47C59',
}

/**
 * Openable Almari / Wardrobe with hinged double doors, hanging rail,
 * hanging shirts, folded clothes stacks, storage boxes & interior LED strip.
 */
function OpenableWardrobe({ m, isOpen }) {
  const leftDoorRef = useRef(null)
  const rightDoorRef = useRef(null)

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 7.5)
    const targetLeft = isOpen ? -Math.PI * 0.58 : 0
    const targetRight = isOpen ? Math.PI * 0.58 : 0
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(leftDoorRef.current.rotation.y, targetLeft, k)
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(rightDoorRef.current.rotation.y, targetRight, k)
    }
  })

  return (
    <group>
      {/* Hollow Carcass (Back, Sides, Top, Bottom — NO solid front slab blocking inside!) */}
      <mesh position={[0, 1.04, -0.26]} castShadow receiveShadow material={m.interiorOak}>
        <boxGeometry args={[1.96, 2.08, 0.04]} />
      </mesh>
      <mesh position={[-0.96, 1.04, 0]} castShadow receiveShadow material={m.primary}>
        <boxGeometry args={[0.04, 2.08, 0.56]} />
      </mesh>
      <mesh position={[0.96, 1.04, 0]} castShadow receiveShadow material={m.primary}>
        <boxGeometry args={[0.04, 2.08, 0.56]} />
      </mesh>
      <mesh position={[0, 2.06, 0]} castShadow material={m.primary}>
        <boxGeometry args={[1.96, 0.04, 0.56]} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow material={m.primary}>
        <boxGeometry args={[1.96, 0.08, 0.56]} />
      </mesh>

      {/* Center Partition */}
      <mesh position={[0, 1.04, -0.02]} material={m.interiorOak}>
        <boxGeometry args={[0.035, 1.98, 0.48]} />
      </mesh>

      {/* Warm Interior LED Strip (brighter when doors open) */}
      <mesh position={[0, 2.02, 0.14]} material={m.glow}>
        <boxGeometry args={[1.7, 0.02, 0.05]} />
      </mesh>

      {/* === LEFT BAY: Hanging Rail + Hanging Shirts + Lower Shoe Boxes === */}
      <mesh position={[-0.48, 1.62, -0.02]} rotation={[0, 0, Math.PI / 2]} material={m.brass}>
        <cylinderGeometry args={[0.016, 0.016, 0.88, 10]} />
      </mesh>
      {/* Hanging garments */}
      {[
        [-0.78, m.clothCream, 0.62],
        [-0.62, m.clothSlate, 0.7],
        [-0.46, m.clothSage, 0.66],
        [-0.3, m.clothWalnut, 0.72],
        [-0.16, m.clothCream, 0.64],
      ].map(([gx, mat, h]) => (
        <RoundedBox
          key={gx}
          args={[0.11, h, 0.34]}
          radius={0.025}
          smoothness={2}
          position={[gx, 1.58 - h / 2, -0.02]}
          material={mat}
        />
      ))}
      {/* Upper shelf & luggage boxes */}
      <mesh position={[-0.48, 1.72, -0.02]} material={m.interiorOak}>
        <boxGeometry args={[0.9, 0.03, 0.46]} />
      </mesh>
      <RoundedBox args={[0.38, 0.22, 0.32]} radius={0.015} position={[-0.64, 1.85, -0.02]} material={m.accent} />
      <RoundedBox args={[0.34, 0.18, 0.3]} radius={0.015} position={[-0.26, 1.83, -0.02]} material={m.wood} />
      {/* Lower shelf */}
      <mesh position={[-0.48, 0.42, -0.02]} material={m.interiorOak}>
        <boxGeometry args={[0.9, 0.03, 0.46]} />
      </mesh>
      <RoundedBox args={[0.32, 0.18, 0.28]} radius={0.01} position={[-0.66, 0.18, -0.02]} material={m.accent} />
      <RoundedBox args={[0.32, 0.18, 0.28]} radius={0.01} position={[-0.28, 0.18, -0.02]} material={m.wood} />

      {/* === RIGHT BAY: Shelves with Folded Clothes Stacks === */}
      {[0.46, 0.9, 1.34, 1.72].map((sy) => (
        <mesh key={sy} position={[0.48, sy, -0.02]} material={m.interiorOak}>
          <boxGeometry args={[0.9, 0.03, 0.46]} />
        </mesh>
      ))}
      {/* Folded garment stacks */}
      <RoundedBox args={[0.3, 0.12, 0.32]} radius={0.02} position={[0.28, 1.42, -0.02]} material={m.clothCream} />
      <RoundedBox args={[0.28, 0.1, 0.3]} radius={0.02} position={[0.28, 1.53, -0.02]} material={m.clothSage} />
      <RoundedBox args={[0.3, 0.13, 0.32]} radius={0.02} position={[0.66, 1.43, -0.02]} material={m.clothSlate} />
      <RoundedBox args={[0.3, 0.12, 0.32]} radius={0.02} position={[0.28, 0.98, -0.02]} material={m.clothWalnut} />
      <RoundedBox args={[0.3, 0.11, 0.32]} radius={0.02} position={[0.66, 0.98, -0.02]} material={m.clothCream} />
      <RoundedBox args={[0.32, 0.14, 0.32]} radius={0.02} position={[0.46, 0.55, -0.02]} material={m.accent} />

      {/* === LEFT HINGED DOOR === */}
      <group ref={leftDoorRef} position={[-0.95, 1.04, 0.27]}>
        <RoundedBox args={[0.94, 2.02, 0.035]} radius={0.012} smoothness={2} position={[0.47, 0, 0]} castShadow material={m.primary} />
        <mesh position={[0.84, 0, 0.032]} material={m.brass}>
          <boxGeometry args={[0.024, 0.48, 0.03]} />
        </mesh>
      </group>

      {/* === RIGHT HINGED DOOR === */}
      <group ref={rightDoorRef} position={[0.95, 1.04, 0.27]}>
        <RoundedBox args={[0.94, 2.02, 0.035]} radius={0.012} smoothness={2} position={[-0.47, 0, 0]} castShadow material={m.primary} />
        <mesh position={[-0.84, 0, 0.032]} material={m.brass}>
          <boxGeometry args={[0.024, 0.48, 0.03]} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Openable Elara Sideboard showing ceramic dinnerware & stacked plates inside.
 */
function OpenableSideboard({ m, isOpen }) {
  const leftDoorRef = useRef(null)
  const rightDoorRef = useRef(null)

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 7.5)
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(leftDoorRef.current.rotation.y, isOpen ? -Math.PI * 0.56 : 0, k)
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(rightDoorRef.current.rotation.y, isOpen ? Math.PI * 0.56 : 0, k)
    }
  })

  return (
    <group>
      {/* Brass legs */}
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.1, 0]} castShadow material={m.brass}>
          <cylinderGeometry args={[0.02, 0.018, 0.2, 8]} />
        </mesh>
      ))}
      {/* Hollow carcass */}
      <mesh position={[0, 0.48, -0.2]} material={m.interiorOak}>
        <boxGeometry args={[1.88, 0.54, 0.03]} />
      </mesh>
      <mesh position={[-0.92, 0.48, 0]} castShadow material={m.primary}>
        <boxGeometry args={[0.04, 0.54, 0.44]} />
      </mesh>
      <mesh position={[0.92, 0.48, 0]} castShadow material={m.primary}>
        <boxGeometry args={[0.04, 0.54, 0.44]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow material={m.primary}>
        <boxGeometry args={[1.88, 0.04, 0.44]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={m.primary}>
        <boxGeometry args={[1.88, 0.04, 0.44]} />
      </mesh>
      {/* Interior shelf + stacked ceramic plates & bowls */}
      <mesh position={[0, 0.47, -0.02]} material={m.interiorOak}>
        <boxGeometry args={[1.8, 0.025, 0.36]} />
      </mesh>
      <mesh position={[-0.5, 0.54, -0.02]} material={m.accent}>
        <cylinderGeometry args={[0.14, 0.13, 0.09, 16]} />
      </mesh>
      <mesh position={[-0.14, 0.53, -0.02]} material={m.clothCream}>
        <cylinderGeometry args={[0.11, 0.09, 0.08, 16]} />
      </mesh>
      <mesh position={[0.38, 0.3, -0.02]} material={m.accent}>
        <cylinderGeometry args={[0.15, 0.14, 0.12, 16]} />
      </mesh>
      <mesh position={[0.68, 0.31, -0.02]} material={m.clothSage}>
        <cylinderGeometry args={[0.09, 0.08, 0.15, 16]} />
      </mesh>

      {/* Left & Right Hinged Doors */}
      <group ref={leftDoorRef} position={[-0.91, 0.48, 0.22]}>
        <RoundedBox args={[0.9, 0.48, 0.03]} radius={0.01} position={[0.45, 0, 0]} castShadow material={m.primary} />
        <mesh position={[0.82, 0, 0.028]} material={m.brass}>
          <boxGeometry args={[0.022, 0.18, 0.024]} />
        </mesh>
      </group>
      <group ref={rightDoorRef} position={[0.91, 0.48, 0.22]}>
        <RoundedBox args={[0.9, 0.48, 0.03]} radius={0.01} position={[-0.45, 0, 0]} castShadow material={m.primary} />
        <mesh position={[-0.82, 0, 0.028]} material={m.brass}>
          <boxGeometry args={[0.022, 0.18, 0.024]} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Openable Nightstand / Bedside Table with sliding drawer & interior tray.
 */
function OpenableNightstand({ m, isOpen }) {
  const drawerRef = useRef(null)
  useFrame((_, delta) => {
    if (!drawerRef.current) return
    const k = Math.min(1, delta * 8)
    drawerRef.current.position.z = THREE.MathUtils.lerp(drawerRef.current.position.z, isOpen ? 0.24 : 0, k)
  })

  return (
    <group>
      {[[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.065, z]} castShadow material={m.wood}>
          <cylinderGeometry args={[0.02, 0.015, 0.13, 8]} />
        </mesh>
      ))}
      {/* Hollow body */}
      <mesh position={[0, 0.3, -0.2]} material={m.interiorOak}>
        <boxGeometry args={[0.52, 0.32, 0.03]} />
      </mesh>
      <mesh position={[-0.24, 0.3, 0]} castShadow material={m.primary}>
        <boxGeometry args={[0.04, 0.32, 0.44]} />
      </mesh>
      <mesh position={[0.24, 0.3, 0]} castShadow material={m.primary}>
        <boxGeometry args={[0.04, 0.32, 0.44]} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow material={m.primary}>
        <boxGeometry args={[0.52, 0.035, 0.44]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={m.primary}>
        <boxGeometry args={[0.52, 0.035, 0.44]} />
      </mesh>

      {/* Sliding Drawer Box */}
      <group ref={drawerRef} position={[0, 0.3, 0]}>
        <mesh position={[0, -0.05, 0]} material={m.interiorOak}>
          <boxGeometry args={[0.42, 0.02, 0.36]} />
        </mesh>
        <mesh position={[-0.2, 0.01, 0]} material={m.interiorOak}>
          <boxGeometry args={[0.02, 0.12, 0.36]} />
        </mesh>
        <mesh position={[0.2, 0.01, 0]} material={m.interiorOak}>
          <boxGeometry args={[0.02, 0.12, 0.36]} />
        </mesh>
        {/* Front Drawer Panel */}
        <RoundedBox args={[0.46, 0.24, 0.03]} radius={0.01} position={[0, 0, 0.2]} castShadow material={m.primary} />
        <mesh position={[0, 0.02, 0.23]} material={m.brass}>
          <boxGeometry args={[0.1, 0.018, 0.02]} />
        </mesh>
        {/* Small notepad & watch tray inside drawer */}
        <mesh position={[-0.08, -0.025, 0.02]} material={m.clothCream}>
          <boxGeometry args={[0.14, 0.025, 0.18]} />
        </mesh>
        <mesh position={[0.1, -0.03, 0.02]} material={m.wood}>
          <boxGeometry args={[0.1, 0.02, 0.1]} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Atlas Office Desk with sliding under-drawer showing tidy tray & notebook inside.
 */
function OpenableDesk({ m, isOpen }) {
  const drawerRef = useRef(null)
  useFrame((_, delta) => {
    if (!drawerRef.current) return
    const k = Math.min(1, delta * 8)
    drawerRef.current.position.z = THREE.MathUtils.lerp(drawerRef.current.position.z, isOpen ? 0.26 : 0, k)
  })

  return (
    <group>
      <RoundedBox args={[1.76, 0.06, 0.74]} radius={0.02} smoothness={2} position={[0, 0.74, 0]} castShadow receiveShadow material={m.primary} />
      {[[-0.78, -0.3], [0.78, -0.3], [-0.78, 0.3], [0.78, 0.3]].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.36, z]} castShadow material={m.metal}>
          <boxGeometry args={[0.045, 0.72, 0.045]} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, -0.14]} castShadow material={m.metal}>
        <boxGeometry args={[0.56, 0.34, 0.025]} />
      </mesh>
      {/* Under-desk Sliding Drawer */}
      <group ref={drawerRef} position={[0.42, 0.64, 0]}>
        <mesh position={[0, -0.04, 0]} material={m.interiorOak}>
          <boxGeometry args={[0.58, 0.02, 0.42]} />
        </mesh>
        <RoundedBox args={[0.62, 0.12, 0.03]} radius={0.01} position={[0, 0, 0.22]} material={m.primary} />
        <mesh position={[0, 0, 0.25]} material={m.brass}>
          <boxGeometry args={[0.12, 0.016, 0.02]} />
        </mesh>
        <mesh position={[-0.12, -0.015, 0]} material={m.clothCream}>
          <boxGeometry args={[0.2, 0.025, 0.26]} />
        </mesh>
        <mesh position={[0.14, -0.02, 0]} material={m.metal}>
          <boxGeometry args={[0.16, 0.015, 0.06]} />
        </mesh>
      </group>
    </group>
  )
}

function renderSlugGeometry(slug, m, isOpen) {
  switch (slug) {
    case 'camden-wardrobe':
      return <OpenableWardrobe m={m} isOpen={isOpen} />
    case 'elara-sideboard':
      return <OpenableSideboard m={m} isOpen={isOpen} />
    case 'kova-nightstand':
    case 'haven-bedside-table':
      return <OpenableNightstand m={m} isOpen={isOpen} />
    case 'atlas-office-desk':
      return <OpenableDesk m={m} isOpen={isOpen} />

    case 'arlo-lounge-sofa':
    case 'cove-outdoor-sofa':
      return (
        <group>
          <mesh position={[0, 0.09, -0.02]} castShadow receiveShadow material={m.wood}>
            <boxGeometry args={[2.3, 0.18, 0.82]} />
          </mesh>
          <RoundedBox args={[2.46, 0.16, 0.9]} radius={0.05} smoothness={2} position={[0, 0.25, 0]} castShadow receiveShadow material={m.primary} />
          {[-0.75, 0, 0.75].map((cx) => (
            <RoundedBox key={cx} args={[0.72, 0.18, 0.72]} radius={0.05} smoothness={2} position={[cx, 0.39, 0.05]} castShadow material={m.primary} />
          ))}
          <RoundedBox args={[2.46, 0.52, 0.2]} radius={0.06} smoothness={2} position={[0, 0.56, -0.34]} castShadow material={m.primary} />
          <RoundedBox args={[0.18, 0.42, 0.88]} radius={0.05} smoothness={2} position={[-1.14, 0.45, 0]} castShadow material={m.primary} />
          <RoundedBox args={[0.18, 0.42, 0.88]} radius={0.05} smoothness={2} position={[1.14, 0.45, 0]} castShadow material={m.primary} />
        </group>
      )

    case 'nordic-oak-coffee-table':
      return (
        <group>
          <RoundedBox args={[1.3, 0.07, 0.7]} radius={0.025} smoothness={2} position={[0, 0.36, 0]} castShadow receiveShadow material={m.primary} />
          <mesh position={[-0.4, 0.17, 0]} castShadow material={m.wood}>
            <cylinderGeometry args={[0.11, 0.13, 0.34, 16]} />
          </mesh>
          <mesh position={[0.4, 0.17, 0]} castShadow material={m.wood}>
            <cylinderGeometry args={[0.11, 0.13, 0.34, 16]} />
          </mesh>
        </group>
      )

    case 'terra-console-table':
    case 'siena-travertine-console':
      return (
        <group>
          <RoundedBox args={[1.38, 0.065, 0.38]} radius={0.015} smoothness={2} position={[0, 0.76, 0]} castShadow receiveShadow material={m.primary} />
          <mesh position={[-0.48, 0.37, 0]} castShadow material={m.primary}>
            <boxGeometry args={[0.16, 0.74, 0.28]} />
          </mesh>
          <mesh position={[0.48, 0.37, 0]} castShadow material={m.primary}>
            <boxGeometry args={[0.16, 0.74, 0.28]} />
          </mesh>
        </group>
      )

    case 'milo-lounge-chair':
      return (
        <group>
          <mesh position={[0, 0.08, 0]} castShadow material={m.wood}>
            <cylinderGeometry args={[0.34, 0.32, 0.16, 20]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow material={m.primary}>
            <cylinderGeometry args={[0.4, 0.38, 0.24, 20]} />
          </mesh>
          <mesh position={[0, 0.54, 0]} castShadow material={m.primary}>
            <cylinderGeometry args={[0.41, 0.4, 0.38, 20, 1, true, Math.PI * 0.65, Math.PI * 1.7]} />
          </mesh>
          <RoundedBox args={[0.38, 0.28, 0.12]} radius={0.04} smoothness={2} position={[0, 0.54, -0.22]} material={m.accent} />
        </group>
      )

    case 'haven-accent-chair':
      return (
        <group>
          {[[-0.28, -0.25], [0.28, -0.25], [-0.28, 0.25], [0.28, 0.25]].map(([lx, lz]) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.15, lz]} castShadow material={m.wood}>
              <cylinderGeometry args={[0.025, 0.018, 0.3, 10]} />
            </mesh>
          ))}
          <RoundedBox args={[0.72, 0.16, 0.68]} radius={0.05} smoothness={2} position={[0, 0.35, 0]} castShadow receiveShadow material={m.primary} />
          <RoundedBox args={[0.7, 0.44, 0.14]} radius={0.05} smoothness={2} position={[0, 0.6, -0.27]} rotation={[-0.14, 0, 0]} castShadow material={m.primary} />
        </group>
      )

    case 'vera-dining-chair':
    case 'luna-dining-chair':
      return (
        <group>
          {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([lx, lz]) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.22, lz]} castShadow material={m.wood}>
              <cylinderGeometry args={[0.02, 0.015, 0.44, 8]} />
            </mesh>
          ))}
          <RoundedBox args={[0.44, 0.07, 0.42]} radius={0.03} smoothness={2} position={[0, 0.45, 0]} castShadow material={m.primary} />
          <RoundedBox args={[0.44, 0.34, 0.06]} radius={0.025} smoothness={2} position={[0, 0.68, -0.18]} rotation={[-0.1, 0, 0]} castShadow material={m.wood} />
        </group>
      )

    case 'aura-floor-lamp':
      return (
        <group>
          <mesh position={[0, 0.03, 0]} castShadow material={m.primary}>
            <cylinderGeometry args={[0.22, 0.24, 0.06, 20]} />
          </mesh>
          <mesh position={[0, 0.88, 0]} castShadow material={m.primary}>
            <cylinderGeometry args={[0.022, 0.024, 1.72, 10]} />
          </mesh>
          <mesh position={[0.14, 1.7, 0]} rotation={[0, 0, Math.PI / 2]} material={m.brass}>
            <cylinderGeometry args={[0.014, 0.014, 0.32, 8]} />
          </mesh>
          <mesh position={[0.28, 1.58, 0]} castShadow material={m.glow}>
            <cylinderGeometry args={[0.16, 0.2, 0.26, 20]} />
          </mesh>
        </group>
      )

    case 'luna-table-lamp':
      return (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow material={m.primary}>
            <cylinderGeometry args={[0.11, 0.14, 0.44, 16]} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow material={m.glow}>
            <sphereGeometry args={[0.17, 16, 16]} />
          </mesh>
        </group>
      )

    case 'solace-king-bed':
      return (
        <group>
          <RoundedBox args={[2.0, 0.24, 2.12]} radius={0.03} smoothness={2} position={[0, 0.13, 0]} castShadow receiveShadow material={m.wood} />
          <RoundedBox args={[2.1, 1.0, 0.14]} radius={0.05} smoothness={2} position={[0, 0.55, -1.02]} castShadow material={m.primary} />
          <RoundedBox args={[1.88, 0.22, 1.98]} radius={0.05} smoothness={2} position={[0, 0.35, 0.02]} castShadow material={m.accent} />
          <RoundedBox args={[1.92, 0.16, 1.48]} radius={0.05} smoothness={2} position={[0, 0.44, 0.24]} castShadow material={m.primary} />
          <RoundedBox args={[0.68, 0.2, 0.32]} radius={0.06} smoothness={2} position={[-0.45, 0.55, -0.74]} rotation={[-0.25, 0, 0]} material={m.accent} />
          <RoundedBox args={[0.68, 0.2, 0.32]} radius={0.06} smoothness={2} position={[0.45, 0.55, -0.74]} rotation={[-0.25, 0, 0]} material={m.accent} />
        </group>
      )

    case 'forma-dining-table':
      return (
        <group>
          <RoundedBox args={[2.16, 0.08, 0.96]} radius={0.03} smoothness={2} position={[0, 0.74, 0]} castShadow receiveShadow material={m.primary} />
          <mesh position={[-0.68, 0.36, 0]} castShadow material={m.wood}>
            <cylinderGeometry args={[0.13, 0.22, 0.72, 16]} />
          </mesh>
          <mesh position={[0.68, 0.36, 0]} castShadow material={m.wood}>
            <cylinderGeometry args={[0.13, 0.22, 0.72, 16]} />
          </mesh>
        </group>
      )

    case 'oslo-bookshelf':
    default:
      return (
        <group>
          {[-0.82, 0, 0.82].map((x) => (
            <mesh key={x} position={[x, 0.98, 0]} castShadow material={m.metal}>
              <boxGeometry args={[0.04, 1.96, 0.34]} />
            </mesh>
          ))}
          {[0.18, 0.62, 1.06, 1.5, 1.92].map((y) => (
            <mesh key={y} position={[0, y, 0]} castShadow receiveShadow material={m.primary}>
              <boxGeometry args={[1.72, 0.04, 0.36]} />
            </mesh>
          ))}
          <RoundedBox args={[0.32, 0.22, 0.22]} radius={0.015} position={[-0.4, 1.18, 0]} material={m.clothSage} />
          <RoundedBox args={[0.28, 0.24, 0.2]} radius={0.015} position={[0.38, 0.74, 0]} material={m.clothCream} />
        </group>
      )
  }
}

export function StoreFurnitureMesh({
  slug,
  displayName,
  colorName = '',
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  isSelected = false,
  isHovered = false,
  isOpen = false,
  onClick,
  onDoubleClick,
  onHover,
}) {
  const effectiveHex =
    resolveColorHex(colorName) || DEFAULT_PRIMARY_BY_SLUG[slug] || '#C9B396'

  const mats = useMemo(() => buildPieceMaterials(effectiveHex), [effectiveHex])

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((mat) => mat?.dispose?.())
    }
  }, [mats])

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      onDoubleClick={(e) => {
        e.stopPropagation()
        onDoubleClick?.()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover?.(true)
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        onHover?.(false)
        if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
      }}
    >
      {renderSlugGeometry(slug, mats, isOpen)}

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.72, 0.82, 32]} />
          <meshBasicMaterial
            color={isSelected ? '#684B38' : '#A47C59'}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
            depthWrite={false}
          />
        </mesh>
      )}

      {(isSelected || isHovered) && displayName && (
        <Html
          position={[0, 1.44, 0]}
          center
          style={{ pointerEvents: 'none' }}
          zIndexRange={[10, 0]}
        >
          <div
            className={`whitespace-nowrap border px-2 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] shadow-sm ${
              isSelected
                ? 'border-deep-walnut bg-charcoal/95 text-cream'
                : 'border-charcoal/20 bg-cream/95 text-charcoal'
            }`}
          >
            {displayName}
            {colorName ? ` • ${colorName}` : ''}
            {isOpen ? ' • Open' : ''}
          </div>
        </Html>
      )}
    </group>
  )
}
