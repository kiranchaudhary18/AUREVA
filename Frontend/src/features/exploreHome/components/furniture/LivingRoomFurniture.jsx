import { RoundedBox } from '@react-three/drei'
import { getRoomFurnitureAssets } from '../../constants/furnitureAssets'
import { resolveFurnitureMaterialOverride } from '../../constants/furnitureMaterialConfig'
import { useCustomMaterial } from '../../hooks/useCustomMaterial'
import { BookStack, CeramicVase, PottedPlant } from './DecorProps'
import { InteractiveFurniture } from './InteractiveFurniture'

function ArloSofaMesh({ materials, override }) {
  const upholstery = useCustomMaterial(materials.linen, override)
  return (
    <group>
      {/* Recessed solid walnut plinth (stays untouched when upholstery changes) */}
      <mesh position={[0, 0.09, -0.02]} castShadow receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[2.56, 0.18, 0.84]} />
      </mesh>
      <RoundedBox args={[2.72, 0.16, 0.94]} radius={0.05} smoothness={3} position={[0, 0.24, 0]} castShadow receiveShadow material={upholstery} />
      {[-0.82, 0, 0.82].map((cx) => (
        <RoundedBox key={cx} args={[0.8, 0.18, 0.78]} radius={0.06} smoothness={3} position={[cx, 0.38, 0.06]} castShadow receiveShadow material={upholstery} />
      ))}
      <RoundedBox args={[2.72, 0.56, 0.22]} radius={0.07} smoothness={3} position={[0, 0.56, -0.35]} castShadow receiveShadow material={upholstery} />
      {[-0.82, 0, 0.82].map((cx) => (
        <RoundedBox key={`b-${cx}`} args={[0.78, 0.38, 0.16]} radius={0.06} smoothness={3} position={[cx, 0.62, -0.22]} rotation={[-0.14, 0, 0]} castShadow receiveShadow material={upholstery} />
      ))}
      <RoundedBox args={[0.2, 0.44, 0.92]} radius={0.06} smoothness={3} position={[-1.26, 0.46, 0]} castShadow receiveShadow material={upholstery} />
      <RoundedBox args={[0.2, 0.44, 0.92]} radius={0.06} smoothness={3} position={[1.26, 0.46, 0]} castShadow receiveShadow material={upholstery} />
      {/* Accent throw pillows stay decorative */}
      <RoundedBox args={[0.38, 0.36, 0.12]} radius={0.04} smoothness={2} position={[-0.98, 0.62, -0.05]} rotation={[-0.18, 0.38, 0.06]} castShadow material={materials.walnut} />
      <RoundedBox args={[0.38, 0.36, 0.12]} radius={0.04} smoothness={2} position={[0.98, 0.62, -0.05]} rotation={[-0.18, -0.38, -0.06]} castShadow material={materials.ceramic} />
    </group>
  )
}

function NordicCoffeeTableMesh({ materials, override }) {
  const topMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[1.42, 0.075, 0.76]} radius={0.028} smoothness={3} position={[0, 0.37, 0]} castShadow receiveShadow material={topMat} />
      <mesh position={[-0.44, 0.175, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.13, 0.15, 0.35, 22]} />
      </mesh>
      <mesh position={[0.44, 0.175, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.13, 0.15, 0.35, 22]} />
      </mesh>
      <BookStack position={[-0.28, 0.408, 0.06]} rotation={[0, 0.18, 0]} materials={materials} />
      <CeramicVase position={[0.32, 0.408, -0.06]} scale={0.92} material={materials.ceramic} stemMaterial={materials.foliage} />
    </group>
  )
}

function HavenAccentChairMesh({ materials, override }) {
  const seatMat = useCustomMaterial(materials.leatherWarm, override)
  return (
    <group>
      {[
        [-0.31, -0.28],
        [0.31, -0.28],
        [-0.31, 0.28],
        [0.31, 0.28],
      ].map(([lx, lz]) => (
        <mesh key={`${lx}-${lz}`} position={[lx, 0.15, lz]} castShadow material={materials.deepWalnut}>
          <cylinderGeometry args={[0.026, 0.018, 0.3, 12]} />
        </mesh>
      ))}
      <RoundedBox args={[0.78, 0.18, 0.74]} radius={0.06} smoothness={3} position={[0, 0.36, 0]} castShadow receiveShadow material={seatMat} />
      <RoundedBox args={[0.76, 0.46, 0.16]} radius={0.06} smoothness={3} position={[0, 0.62, -0.29]} rotation={[-0.14, 0, 0]} castShadow receiveShadow material={seatMat} />
      <RoundedBox args={[0.09, 0.24, 0.62]} radius={0.03} smoothness={2} position={[-0.36, 0.5, 0]} castShadow material={materials.deepWalnut} />
      <RoundedBox args={[0.09, 0.24, 0.62]} radius={0.03} smoothness={2} position={[0.36, 0.5, 0]} castShadow material={materials.deepWalnut} />
    </group>
  )
}

function MiloLoungeChairMesh({ materials, override }) {
  const boucleMat = useCustomMaterial(materials.linen, override)
  return (
    <group>
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.36, 0.34, 0.16, 24]} />
      </mesh>
      <mesh position={[0, 0.28, 0.02]} castShadow receiveShadow material={boucleMat}>
        <cylinderGeometry args={[0.42, 0.4, 0.24, 24]} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow material={boucleMat}>
        <cylinderGeometry args={[0.43, 0.42, 0.38, 24, 1, true, Math.PI * 0.65, Math.PI * 1.7]} />
      </mesh>
      <mesh position={[0, 0.54, 0]} material={boucleMat}>
        <cylinderGeometry args={[0.33, 0.32, 0.38, 24, 1, true, Math.PI * 0.65, Math.PI * 1.7]} />
      </mesh>
      <RoundedBox args={[0.42, 0.32, 0.14]} radius={0.05} smoothness={2} position={[0, 0.54, -0.24]} castShadow material={materials.linenPillow} />
    </group>
  )
}

function AuraFloorLampMesh({ materials, override }) {
  const frameMat = useCustomMaterial(materials.charcoal, override)
  return (
    <group>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow material={frameMat}>
        <cylinderGeometry args={[0.24, 0.26, 0.06, 24]} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow material={frameMat}>
        <cylinderGeometry args={[0.022, 0.024, 1.74, 12]} />
      </mesh>
      {/* Brass arm & warm glowing linen shade preserved */}
      <mesh position={[0.16, 1.74, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.36, 10]} />
      </mesh>
      <mesh position={[0.32, 1.62, 0]} castShadow material={materials.pendantGlow}>
        <cylinderGeometry args={[0.18, 0.22, 0.28, 24]} />
      </mesh>
    </group>
  )
}

function TerraConsoleMesh({ materials, override }) {
  const stoneMat = useCustomMaterial(materials.walnut, override)
  return (
    <group>
      <RoundedBox args={[1.45, 0.06, 0.4]} radius={0.015} smoothness={2} position={[0, 0.78, 0]} castShadow receiveShadow material={stoneMat} />
      <mesh position={[-0.58, 0.38, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.12, 0.76, 0.34]} />
      </mesh>
      <mesh position={[0.58, 0.38, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.12, 0.76, 0.34]} />
      </mesh>
      <CeramicVase position={[-0.25, 0.81, 0]} scale={0.95} material={materials.ceramicDark} />
      <BookStack position={[0.26, 0.81, 0]} materials={materials} />
    </group>
  )
}

function SideTableAccentMesh({ materials }) {
  return (
    <group>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={materials.travertine}>
        <cylinderGeometry args={[0.24, 0.22, 0.48, 20]} />
      </mesh>
      <CeramicVase position={[0, 0.48, 0]} scale={0.78} material={materials.ceramic} stemMaterial={materials.foliage} />
    </group>
  )
}

const LIVING_MESHES = {
  'lr-arlo-sofa': (m, ov) => <ArloSofaMesh materials={m} override={ov} />,
  'lr-nordic-coffee-table': (m, ov) => <NordicCoffeeTableMesh materials={m} override={ov} />,
  'lr-haven-accent-chair': (m, ov) => <HavenAccentChairMesh materials={m} override={ov} />,
  'lr-milo-lounge-chair': (m, ov) => <MiloLoungeChairMesh materials={m} override={ov} />,
  'lr-aura-floor-lamp': (m, ov) => <AuraFloorLampMesh materials={m} override={ov} />,
  'lr-terra-console': (m, ov) => <TerraConsoleMesh materials={m} override={ov} />,
  'lr-side-table-accent': (m) => <SideTableAccentMesh materials={m} />,
}

export function LivingRoomFurniture({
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
  const assets = getRoomFurnitureAssets('living-room')

  return (
    <group name="living-room-furniture">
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
            fallback={LIVING_MESHES[asset.id]?.(materials, override) || null}
            isSelected={selectedFurnitureId === fid}
            isHovered={hoveredFurnitureId === fid}
            onSelect={onSelectFurniture}
            onHoverChange={onFurnitureHoverChange}
          />
        )
      })}

      {/* Architectural media screen preserved */}
      <mesh position={[-3.55, 1.15, 5.26]} castShadow material={materials.screenDark}>
        <boxGeometry args={[1.65, 0.92, 0.04]} />
      </mesh>
      <mesh position={[-3.55, 0.52, 5.26]} material={materials.brass}>
        <boxGeometry args={[0.42, 0.03, 0.14]} />
      </mesh>
      <PottedPlant position={[-6.35, 0.01, 0.65]} scale={1.05} materials={materials} />
    </group>
  )
}
