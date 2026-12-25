import { RoundedBox } from '@react-three/drei'
import { getRoomFurnitureAssets } from '../../constants/furnitureAssets'
import { resolveFurnitureMaterialOverride } from '../../constants/furnitureMaterialConfig'
import { useCustomMaterial } from '../../hooks/useCustomMaterial'
import { BookStack, CeramicVase, PottedPlant } from './DecorProps'
import { InteractiveFurniture } from './InteractiveFurniture'

function AtlasDeskMesh({ materials, override }) {
  const topMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[1.92, 0.06, 0.78]} radius={0.02} smoothness={2} position={[0, 0.74, 0]} castShadow receiveShadow material={topMat} />
      <mesh position={[0, 0.67, 0.02]} castShadow receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[1.76, 0.08, 0.68]} />
      </mesh>
      {/* Matte charcoal legs & monitor stay untouched */}
      {[
        [-0.86, -0.32],
        [0.86, -0.32],
        [-0.86, 0.32],
        [0.86, 0.32],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.36, z]} castShadow material={materials.charcoal}>
          <boxGeometry args={[0.045, 0.72, 0.045]} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, -0.14]} material={materials.charcoal}>
        <boxGeometry args={[0.2, 0.02, 0.14]} />
      </mesh>
      <mesh position={[0, 0.94, -0.16]} material={materials.charcoal}>
        <boxGeometry args={[0.04, 0.26, 0.03]} />
      </mesh>
      <mesh position={[0, 1.06, -0.14]} castShadow material={materials.screenDark}>
        <boxGeometry args={[0.64, 0.38, 0.025]} />
      </mesh>
      <group position={[-0.68, 0.77, -0.16]}>
        <mesh position={[0, 0.015, 0]} material={materials.charcoal}>
          <cylinderGeometry args={[0.075, 0.08, 0.03, 14]} />
        </mesh>
        <mesh position={[0, 0.18, 0]} material={materials.brass}>
          <cylinderGeometry args={[0.01, 0.01, 0.32, 8]} />
        </mesh>
        <mesh position={[0.06, 0.34, 0.02]} material={materials.pendantGlow}>
          <coneGeometry args={[0.1, 0.14, 16]} />
        </mesh>
      </group>
      <BookStack position={[0.64, 0.77, 0.06]} rotation={[0, -0.25, 0]} materials={materials} />
    </group>
  )
}

function OfficeChairMesh({ materials }) {
  return (
    <group>
      <mesh position={[0, 0.04, 0]} castShadow material={materials.charcoal}>
        <cylinderGeometry args={[0.3, 0.3, 0.03, 16]} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow material={materials.charcoal}>
        <cylinderGeometry args={[0.032, 0.032, 0.4, 12]} />
      </mesh>
      <RoundedBox args={[0.56, 0.09, 0.52]} radius={0.035} smoothness={2} position={[0, 0.47, 0]} castShadow receiveShadow material={materials.leatherWarm} />
      <RoundedBox args={[0.54, 0.48, 0.09]} radius={0.04} smoothness={2} position={[0, 0.74, -0.22]} rotation={[-0.08, 0, 0]} castShadow material={materials.leatherWarm} />
      <RoundedBox args={[0.05, 0.18, 0.36]} radius={0.02} smoothness={2} position={[-0.27, 0.62, 0]} material={materials.charcoal} />
      <RoundedBox args={[0.05, 0.18, 0.36]} radius={0.02} smoothness={2} position={[0.27, 0.62, 0]} material={materials.charcoal} />
    </group>
  )
}

function OsloBookshelfMesh({ materials, override }) {
  const shelfMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      {/* Charcoal frame uprights stay untouched */}
      {[-0.92, 0, 0.92].map((x) => (
        <mesh key={x} position={[x, 1.05, 0]} castShadow material={materials.charcoal}>
          <boxGeometry args={[0.04, 2.1, 0.36]} />
        </mesh>
      ))}
      {[0.18, 0.64, 1.1, 1.56, 2.02].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow material={shelfMat}>
          <boxGeometry args={[1.92, 0.04, 0.38]} />
        </mesh>
      ))}
      <BookStack position={[-0.48, 0.66, 0]} materials={materials} />
      <BookStack position={[0.45, 1.12, 0]} rotation={[0, 0.1, 0]} materials={materials} />
      <CeramicVase position={[0.42, 0.66, 0]} scale={0.78} material={materials.ceramic} />
      <CeramicVase position={[-0.45, 1.58, 0]} scale={0.82} material={materials.ceramicDark} />
    </group>
  )
}

function StorageCabinetMesh({ materials }) {
  return (
    <group>
      <RoundedBox args={[1.42, 0.62, 0.44]} radius={0.02} smoothness={2} position={[0, 0.4, 0]} castShadow receiveShadow material={materials.deepWalnut} />
      <mesh position={[0, 0.4, 0.225]} material={materials.charcoal}>
        <boxGeometry args={[0.015, 0.56, 0.01]} />
      </mesh>
      <CeramicVase position={[-0.36, 0.71, 0]} scale={0.8} material={materials.ceramic} />
      <BookStack position={[0.35, 0.71, 0]} materials={materials} />
    </group>
  )
}

const WORKSPACE_MESHES = {
  'ws-atlas-desk': (m, ov) => <AtlasDeskMesh materials={m} override={ov} />,
  'ws-office-chair': (m) => <OfficeChairMesh materials={m} />,
  'ws-oslo-bookshelf': (m, ov) => <OsloBookshelfMesh materials={m} override={ov} />,
  'ws-storage-cabinet': (m) => <StorageCabinetMesh materials={m} />,
}

export function WorkspaceFurniture({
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
  const assets = getRoomFurnitureAssets('workspace')

  return (
    <group name="workspace-furniture">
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
            fallback={WORKSPACE_MESHES[asset.id]?.(materials, override) || null}
            isSelected={selectedFurnitureId === fid}
            isHovered={hoveredFurnitureId === fid}
            onSelect={onSelectFurniture}
            onHoverChange={onFurnitureHoverChange}
          />
        )
      })}
      <PottedPlant position={[5.92, 0.01, -4.78]} scale={0.95} materials={materials} />
    </group>
  )
}
