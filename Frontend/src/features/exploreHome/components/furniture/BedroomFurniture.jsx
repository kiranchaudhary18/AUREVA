import { RoundedBox } from '@react-three/drei'
import { getRoomFurnitureAssets } from '../../constants/furnitureAssets'
import { resolveFurnitureMaterialOverride } from '../../constants/furnitureMaterialConfig'
import { useCustomMaterial } from '../../hooks/useCustomMaterial'
import { CeramicVase, PottedPlant } from './DecorProps'
import { InteractiveFurniture } from './InteractiveFurniture'

function SolaceBedMesh({ materials, override }) {
  const frameMat = useCustomMaterial(materials.deepWalnut, override)
  const headboardMat = useCustomMaterial(materials.linen, override)
  return (
    <group>
      <RoundedBox args={[2.12, 0.24, 2.24]} radius={0.03} smoothness={2} position={[0, 0.14, 0]} castShadow receiveShadow material={frameMat} />
      <RoundedBox args={[2.22, 1.05, 0.14]} radius={0.05} smoothness={3} position={[0, 0.56, -1.08]} castShadow receiveShadow material={headboardMat} />
      {/* Mattress, duvet, throw, and pillows keep natural bedding contrast */}
      <RoundedBox args={[1.96, 0.24, 2.08]} radius={0.06} smoothness={3} position={[0, 0.36, 0.02]} castShadow receiveShadow material={materials.linen} />
      <RoundedBox args={[2.0, 0.18, 1.56]} radius={0.06} smoothness={3} position={[0, 0.45, 0.28]} castShadow receiveShadow material={materials.linenPillow} />
      <RoundedBox args={[2.02, 0.19, 0.5]} radius={0.05} smoothness={2} position={[0, 0.46, 0.8]} castShadow receiveShadow material={materials.walnut} />
      <RoundedBox args={[0.76, 0.26, 0.34]} radius={0.07} smoothness={3} position={[-0.48, 0.58, -0.78]} rotation={[-0.28, 0, 0]} castShadow material={materials.linen} />
      <RoundedBox args={[0.76, 0.26, 0.34]} radius={0.07} smoothness={3} position={[0.48, 0.58, -0.78]} rotation={[-0.28, 0, 0]} castShadow material={materials.linen} />
      <RoundedBox args={[0.56, 0.22, 0.22]} radius={0.06} smoothness={2} position={[-0.48, 0.56, -0.52]} rotation={[-0.2, 0.05, 0]} castShadow material={materials.ceramicDark} />
      <RoundedBox args={[0.56, 0.22, 0.22]} radius={0.06} smoothness={2} position={[0.48, 0.56, -0.52]} rotation={[-0.2, -0.05, 0]} castShadow material={materials.ceramicDark} />
    </group>
  )
}

function NightstandMesh({ materials, override }) {
  const bodyMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[0.56, 0.36, 0.46]} radius={0.02} smoothness={2} position={[0, 0.32, 0]} castShadow receiveShadow material={bodyMat} />
      <mesh position={[0, 0.32, 0.235]} material={materials.deepWalnut}>
        <boxGeometry args={[0.46, 0.014, 0.01]} />
      </mesh>
      {/* Brass handle stays untouched */}
      <mesh position={[0, 0.4, 0.245]} material={materials.brass}>
        <boxGeometry args={[0.1, 0.018, 0.02]} />
      </mesh>
      {[
        [-0.22, -0.17],
        [0.22, -0.17],
        [-0.22, 0.17],
        [0.22, 0.17],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.07, z]} castShadow material={materials.deepWalnut}>
          <cylinderGeometry args={[0.022, 0.016, 0.14, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function LunaLampMesh({ materials, override }) {
  const baseMat = useCustomMaterial(materials.ceramic, override)
  return (
    <group>
      <mesh position={[0, 0.08, 0]} castShadow material={baseMat}>
        <cylinderGeometry args={[0.075, 0.1, 0.16, 16]} />
      </mesh>
      {/* Glowing opal shade preserved */}
      <mesh position={[0, 0.22, 0]} castShadow material={materials.pendantGlow}>
        <sphereGeometry args={[0.11, 16, 16]} />
      </mesh>
    </group>
  )
}

function CamdenWardrobeMesh({ materials, override }) {
  const doorMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[2.16, 2.24, 0.6]} radius={0.02} smoothness={2} position={[0, 1.12, 0]} castShadow receiveShadow material={doorMat} />
      <mesh position={[0, 1.12, 0.305]} material={materials.deepWalnut}>
        <boxGeometry args={[0.02, 2.18, 0.012]} />
      </mesh>
      {/* Brushed brass handles preserved */}
      <mesh position={[-0.08, 1.12, 0.32]} material={materials.brass}>
        <boxGeometry args={[0.024, 0.56, 0.03]} />
      </mesh>
      <mesh position={[0.08, 1.12, 0.32]} material={materials.brass}>
        <boxGeometry args={[0.024, 0.56, 0.03]} />
      </mesh>
    </group>
  )
}

function BedroomBenchMesh({ materials }) {
  return (
    <group>
      <RoundedBox args={[1.64, 0.14, 0.44]} radius={0.05} smoothness={3} position={[0, 0.36, 0]} castShadow receiveShadow material={materials.linen} />
      <mesh position={[-0.64, 0.15, 0]} castShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.08, 0.3, 0.36]} />
      </mesh>
      <mesh position={[0.64, 0.15, 0]} castShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.08, 0.3, 0.36]} />
      </mesh>
    </group>
  )
}

function DressingTableMesh({ materials }) {
  return (
    <group>
      <RoundedBox args={[1.18, 0.12, 0.46]} radius={0.02} smoothness={2} position={[0, 0.72, 0]} castShadow receiveShadow material={materials.walnut} />
      {[
        [-0.5, -0.18],
        [0.5, -0.18],
        [-0.5, 0.18],
        [0.5, 0.18],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.34, z]} castShadow material={materials.deepWalnut}>
          <cylinderGeometry args={[0.025, 0.018, 0.68, 10]} />
        </mesh>
      ))}
      <mesh position={[0, 1.18, -0.18]} rotation={[Math.PI / 2, 0, 0]} material={materials.brass}>
        <cylinderGeometry args={[0.32, 0.32, 0.03, 24]} />
      </mesh>
      <mesh position={[0, 1.18, -0.16]} rotation={[Math.PI / 2, 0, 0]} material={materials.glass}>
        <cylinderGeometry args={[0.29, 0.29, 0.015, 24]} />
      </mesh>
      <CeramicVase position={[-0.36, 0.78, 0]} scale={0.68} material={materials.ceramic} />
    </group>
  )
}

const BEDROOM_MESHES = {
  'br-solace-king-bed': (m, ov) => <SolaceBedMesh materials={m} override={ov} />,
  'br-kova-nightstand': (m, ov) => <NightstandMesh materials={m} override={ov} />,
  'br-haven-bedside-table': (m, ov) => <NightstandMesh materials={m} override={ov} />,
  'br-luna-lamp-left': (m, ov) => <LunaLampMesh materials={m} override={ov} />,
  'br-luna-lamp-right': (m, ov) => <LunaLampMesh materials={m} override={ov} />,
  'br-camden-wardrobe': (m, ov) => <CamdenWardrobeMesh materials={m} override={ov} />,
  'br-bed-bench': (m) => <BedroomBenchMesh materials={m} />,
  'br-dressing-table': (m) => <DressingTableMesh materials={m} />,
}

export function BedroomFurniture({
  materials,
  selectedFurnitureId = null,
  hoveredFurnitureId = null,
  furnitureCustomizations = {},
  arrangementOverrides = {},
  removedFurnitureIds = [],
  invalidFurnitureId = null,
  onSelectFurniture,
  onFurnitureHoverChange,
}) {
  const assets = getRoomFurnitureAssets('bedroom')

  return (
    <group name="bedroom-furniture">
      {assets.map((asset) => {
        const fid = asset.furnitureId || asset.id
        if (removedFurnitureIds.includes(fid)) return null
        const custom = furnitureCustomizations[fid]
        const override = resolveFurnitureMaterialOverride(
          asset.productSlug,
          custom?.selectedColor,
        )
        return (
          <InteractiveFurniture
            key={fid}
            asset={asset}
            materialOverride={override}
            transformOverride={arrangementOverrides[fid] || null}
            isInvalid={invalidFurnitureId === fid}
            fallback={BEDROOM_MESHES[asset.id]?.(materials, override) || null}
            isSelected={selectedFurnitureId === fid}
            isHovered={hoveredFurnitureId === fid}
            onSelect={onSelectFurniture}
            onHoverChange={onFurnitureHoverChange}
          />
        )
      })}
      <PottedPlant position={[-1.0, 0.01, -1.25]} scale={0.9} materials={materials} />
    </group>
  )
}
