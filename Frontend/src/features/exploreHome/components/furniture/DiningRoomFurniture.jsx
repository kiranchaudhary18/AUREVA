import { RoundedBox } from '@react-three/drei'
import { getRoomFurnitureAssets } from '../../constants/furnitureAssets'
import { resolveFurnitureMaterialOverride } from '../../constants/furnitureMaterialConfig'
import { useCustomMaterial } from '../../hooks/useCustomMaterial'
import { BookStack, CeramicVase, PottedPlant } from './DecorProps'
import { InteractiveFurniture } from './InteractiveFurniture'

function FormaDiningTableMesh({ materials, override }) {
  const topMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[2.32, 0.08, 1.02]} radius={0.03} smoothness={3} position={[0, 0.74, 0]} castShadow receiveShadow material={topMat} />
      <mesh position={[-0.72, 0.36, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.14, 0.24, 0.72, 18]} />
      </mesh>
      <mesh position={[0.72, 0.36, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.14, 0.24, 0.72, 18]} />
      </mesh>
      <CeramicVase position={[0, 0.78, 0]} scale={0.95} material={materials.ceramic} stemMaterial={materials.foliage} />
    </group>
  )
}

function DiningChairMesh({ materials, seatMat, override }) {
  const activeSeat = useCustomMaterial(seatMat, override)
  return (
    <group>
      {[
        [-0.19, -0.18],
        [0.19, -0.18],
        [-0.19, 0.18],
        [0.19, 0.18],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.22, z]} castShadow material={materials.deepWalnut}>
          <cylinderGeometry args={[0.022, 0.016, 0.44, 10]} />
        </mesh>
      ))}
      <RoundedBox args={[0.46, 0.07, 0.44]} radius={0.03} smoothness={2} position={[0, 0.45, 0]} castShadow receiveShadow material={activeSeat} />
      <RoundedBox args={[0.46, 0.34, 0.06]} radius={0.025} smoothness={2} position={[0, 0.68, -0.2]} rotation={[-0.1, 0, 0]} castShadow material={materials.walnut} />
    </group>
  )
}

function ElaraSideboardMesh({ materials, override }) {
  const bodyMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[2.02, 0.56, 0.46]} radius={0.02} smoothness={2} position={[0, 0.5, 0]} castShadow receiveShadow material={bodyMat} />
      {[-0.66, 0, 0.66].map((x) => (
        <mesh key={x} position={[x, 0.5, 0.235]} material={materials.deepWalnut}>
          <boxGeometry args={[0.016, 0.48, 0.01]} />
        </mesh>
      ))}
      {/* Brass legs preserved */}
      {[-0.86, 0.86].map((x) => (
        <mesh key={`leg-${x}`} position={[x, 0.11, 0]} castShadow material={materials.brass}>
          <cylinderGeometry args={[0.02, 0.018, 0.22, 10]} />
        </mesh>
      ))}
      <CeramicVase position={[-0.5, 0.78, 0]} scale={0.9} material={materials.ceramic} stemMaterial={materials.foliage} />
      <BookStack position={[0.45, 0.78, 0]} materials={materials} />
    </group>
  )
}

function SienaMirrorMesh({ materials, override }) {
  const rimMat = useCustomMaterial(materials.brass, override)
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rimMat}>
        <cylinderGeometry args={[0.48, 0.48, 0.04, 28]} />
      </mesh>
      {/* Mirror glass stays untouched */}
      <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]} material={materials.glass}>
        <cylinderGeometry args={[0.44, 0.44, 0.015, 28]} />
      </mesh>
    </group>
  )
}

function SienaConsoleMesh({ materials, override }) {
  const stoneMat = useCustomMaterial(materials.travertine, override)
  return (
    <group>
      <RoundedBox args={[1.48, 0.07, 0.38]} radius={0.015} smoothness={2} position={[0, 0.78, 0]} castShadow receiveShadow material={stoneMat} />
      <mesh position={[-0.5, 0.38, 0]} castShadow receiveShadow material={stoneMat}>
        <boxGeometry args={[0.18, 0.76, 0.28]} />
      </mesh>
      <mesh position={[0.5, 0.38, 0]} castShadow receiveShadow material={stoneMat}>
        <boxGeometry args={[0.18, 0.76, 0.28]} />
      </mesh>
      <CeramicVase position={[0, 0.815, 0]} scale={0.85} material={materials.ceramicDark} />
    </group>
  )
}

function DisplayCabinetMesh({ materials }) {
  return (
    <group>
      <RoundedBox args={[1.05, 1.92, 0.42]} radius={0.02} smoothness={2} position={[0, 0.96, 0]} castShadow receiveShadow material={materials.deepWalnut} />
      <mesh position={[0, 1.15, 0.2]} material={materials.glass}>
        <boxGeometry args={[0.9, 1.32, 0.02]} />
      </mesh>
      {[0.78, 1.16, 1.54].map((y) => (
        <mesh key={y} position={[0, y, 0.02]} material={materials.walnut}>
          <boxGeometry args={[0.92, 0.03, 0.34]} />
        </mesh>
      ))}
      <CeramicVase position={[-0.2, 1.18, 0.04]} scale={0.62} material={materials.ceramic} />
      <CeramicVase position={[0.2, 0.8, 0.04]} scale={0.7} material={materials.ceramicDark} />
    </group>
  )
}

const DINING_MESHES = {
  'dr-forma-dining-table': (m, ov) => <FormaDiningTableMesh materials={m} override={ov} />,
  'dr-vera-chair-1': (m, ov) => <DiningChairMesh materials={m} seatMat={m.linen} override={ov} />,
  'dr-vera-chair-2': (m, ov) => <DiningChairMesh materials={m} seatMat={m.linen} override={ov} />,
  'dr-luna-chair-1': (m, ov) => <DiningChairMesh materials={m} seatMat={m.linenPillow} override={ov} />,
  'dr-luna-chair-2': (m, ov) => <DiningChairMesh materials={m} seatMat={m.linenPillow} override={ov} />,
  'dr-elara-sideboard': (m, ov) => <ElaraSideboardMesh materials={m} override={ov} />,
  'dr-siena-mirror': (m, ov) => <SienaMirrorMesh materials={m} override={ov} />,
  'dr-siena-console': (m, ov) => <SienaConsoleMesh materials={m} override={ov} />,
  'dr-display-cabinet': (m) => <DisplayCabinetMesh materials={m} />,
}

export function DiningRoomFurniture({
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
  const assets = getRoomFurnitureAssets('dining-room')

  return (
    <group name="dining-room-furniture">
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
            fallback={DINING_MESHES[asset.id]?.(materials, override) || null}
            isSelected={selectedFurnitureId === fid}
            isHovered={hoveredFurnitureId === fid}
            onSelect={onSelectFurniture}
            onHoverChange={onFurnitureHoverChange}
          />
        )
      })}
      <PottedPlant position={[0.78, 0.01, 4.7]} scale={1.0} materials={materials} />
    </group>
  )
}
