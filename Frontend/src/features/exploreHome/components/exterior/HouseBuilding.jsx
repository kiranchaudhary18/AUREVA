import { HouseEntrance } from './HouseEntrance'

function ArchitecturalWindow({
  position,
  rotation = [0, 0, 0],
  width,
  height,
  materials,
  warmInterior = false,
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Charcoal Outer Frame */}
      <mesh castShadow material={materials.charcoal}>
        <boxGeometry args={[width + 0.14, height + 0.14, 0.14]} />
      </mesh>
      {/* Recessed Glass Pane */}
      <mesh
        position={[0, 0, 0.02]}
        material={warmInterior ? materials.warmWindowGlass : materials.windowGlass}
      >
        <boxGeometry args={[width, height, 0.08]} />
      </mesh>
      {/* Slim Vertical Mullion */}
      {width > 2.2 && (
        <mesh position={[0, 0, 0.06]} material={materials.charcoal}>
          <boxGeometry args={[0.045, height, 0.06]} />
        </mesh>
      )}
      {/* Bottom Stone Sill */}
      <mesh position={[0, -height / 2 - 0.06, 0.08]} receiveShadow material={materials.stoneStep}>
        <boxGeometry args={[width + 0.24, 0.08, 0.26]} />
      </mesh>
    </group>
  )
}

function Balcony({ x, floor, width, depth, floorHeight, plinthHeight, facadeZ, materials }) {
  const slabY = plinthHeight + floor * floorHeight
  return (
    <group position={[x, slabY, facadeZ + depth / 2]} name={`balcony-${floor}-${x}`}>
      {/* Cantilevered Slab */}
      <mesh castShadow receiveShadow material={materials.plasterAccent}>
        <boxGeometry args={[width, 0.22, depth]} />
      </mesh>
      {/* Warm Walnut Soffit */}
      <mesh position={[0, -0.115, 0]} material={materials.walnutCladding}>
        <boxGeometry args={[width - 0.12, 0.03, depth - 0.1]} />
      </mesh>
      {/* Frameless Glass Balustrade */}
      <mesh position={[0, 0.56, depth / 2 - 0.05]} material={materials.balconyGlass}>
        <boxGeometry args={[width - 0.16, 0.92, 0.04]} />
      </mesh>
      <mesh position={[-width / 2 + 0.05, 0.56, 0]} material={materials.balconyGlass}>
        <boxGeometry args={[0.04, 0.92, depth - 0.12]} />
      </mesh>
      <mesh position={[width / 2 - 0.05, 0.56, 0]} material={materials.balconyGlass}>
        <boxGeometry args={[0.04, 0.92, depth - 0.12]} />
      </mesh>
      {/* Matte Charcoal Top Rail */}
      <mesh position={[0, 1.04, depth / 2 - 0.05]} castShadow material={materials.charcoal}>
        <boxGeometry args={[width - 0.08, 0.05, 0.08]} />
      </mesh>
      <mesh position={[-width / 2 + 0.05, 1.04, 0]} castShadow material={materials.charcoal}>
        <boxGeometry args={[0.08, 0.05, depth]} />
      </mesh>
      <mesh position={[width / 2 - 0.05, 1.04, 0]} castShadow material={materials.charcoal}>
        <boxGeometry args={[0.08, 0.05, depth]} />
      </mesh>
    </group>
  )
}

function LouverScreen({ x, floor, width, height, floorHeight, plinthHeight, facadeZ, materials }) {
  const count = Math.max(4, Math.floor(width / 0.22))
  const baseY = plinthHeight + floor * floorHeight + height / 2
  const spacing = width / count
  return (
    <group position={[x, baseY, facadeZ + 0.08]}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={`louver-${i}`}
          position={[-width / 2 + spacing * (i + 0.5), 0, 0]}
          castShadow
          material={materials.walnutCladding}
        >
          <boxGeometry args={[0.07, height, 0.14]} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Cohesive procedural architectural building driven directly by `exteriorConfig`.
 * Renders distinct silhouettes for 1 BHK, 2 BHK, 3 BHK, 4 BHK, and Luxury Villa
 * with complete 360-degree facades, balconies, louvers, windows, and main entrance.
 */
export function HouseBuilding({
  config,
  materials,
  entranceState,
  representativeAnimState,
  walkWaypoints,
  walkDurationSec,
  greetingSeq,
  onWalkComplete,
  onDoorbellPress,
}) {
  const { footprint, entrance } = config
  const {
    width,
    depth,
    floors,
    floorHeight,
    plinthHeight,
    roofOverhang,
    upperSetback,
  } = footprint

  const halfD = depth / 2
  const halfW = width / 2
  const totalWallH = floors * floorHeight
  const topSlabY = plinthHeight + totalWallH

  return (
    <group name={`house-building-${config.homeType}`}>
      {/* Raised Architectural Stone Plinth */}
      <mesh
        position={[0, plinthHeight / 2, 0]}
        receiveShadow
        castShadow
        material={materials.plinthStone}
      >
        <boxGeometry args={[width + 0.65, plinthHeight, depth + 0.65]} />
      </mesh>

      {/* Ground Floor Volume */}
      <mesh
        position={[0, plinthHeight + floorHeight / 2, 0]}
        castShadow
        receiveShadow
        material={materials.plasterMain}
      >
        <boxGeometry args={[width, floorHeight, depth]} />
      </mesh>

      {/* Subtle Horizontal Architectural Slab Trim Between Ground & Upper Floor */}
      <mesh
        position={[0, plinthHeight + floorHeight, 0]}
        castShadow
        receiveShadow
        material={materials.plasterWarm}
      >
        <boxGeometry args={[width + 0.36, 0.22, depth + 0.36]} />
      </mesh>

      {/* Upper Floors with Subtle Architectural Setback */}
      {floors > 1 &&
        Array.from({ length: floors - 1 }).map((_, idx) => {
          const floorNum = idx + 1
          const setback = upperSetback * (idx === floors - 2 ? 1.15 : 0.6)
          const fW = width - setback
          const fD = depth - setback * 0.65
          const yCenter = plinthHeight + floorNum * floorHeight + floorHeight / 2
          return (
            <group key={`floor-${floorNum}`}>
              <mesh
                position={[0, yCenter, -setback * 0.12]}
                castShadow
                receiveShadow
                material={floorNum % 2 === 1 ? materials.plasterWarm : materials.plasterMain}
              >
                <boxGeometry args={[fW, floorHeight, fD]} />
              </mesh>
              {/* Inter-floor band */}
              <mesh
                position={[0, plinthHeight + (floorNum + 1) * floorHeight, -setback * 0.12]}
                castShadow
                receiveShadow
                material={materials.plasterAccent}
              >
                <boxGeometry args={[fW + 0.34, 0.22, fD + 0.34]} />
              </mesh>
            </group>
          )
        })}

      {/* Primary Cantilevered Roof Slab + Warm Timber Soffit */}
      <group position={[0, topSlabY + 0.22, 0]}>
        <mesh castShadow receiveShadow material={materials.plasterAccent}>
          <boxGeometry args={[width + roofOverhang * 1.4, 0.34, depth + roofOverhang * 1.5]} />
        </mesh>
        <mesh position={[0, -0.185, 0]} material={materials.walnutCladding}>
          <boxGeometry args={[width + roofOverhang * 1.15, 0.04, depth + roofOverhang * 1.25]} />
        </mesh>
        {/* Crisp Charcoal Parapet Coping Cap */}
        <mesh position={[0, 0.2, 0]} material={materials.charcoal}>
          <boxGeometry args={[width + roofOverhang * 1.48, 0.08, depth + roofOverhang * 1.58]} />
        </mesh>
      </group>

      {/* Architectural Corner Accent Fins (Side Depth Framing) */}
      {[-1, 1].map((side) => (
        <mesh
          key={`fin-${side}`}
          position={[side * (halfW + 0.08), plinthHeight + totalWallH / 2, halfD - 0.12]}
          castShadow
          receiveShadow
          material={materials.deepWalnutDoor}
        >
          <boxGeometry args={[0.2, totalWallH + 0.18, 0.56]} />
        </mesh>
      ))}

      {/* Double-Height Glazed Atrium Feature (4 BHK & Luxury Villa) */}
      {config.hasDoubleHeightAtrium && (
        <ArchitecturalWindow
          position={[0, plinthHeight + floorHeight * 1.52, halfD + 0.02]}
          width={Math.min(4.2, entrance.porchWidth - 0.7)}
          height={floorHeight * 0.72}
          materials={materials}
          warmInterior
        />
      )}

      {/* Ground-Floor Front Windows */}
      {(config.groundWindows || []).map((w, i) => (
        <ArchitecturalWindow
          key={`gw-${i}`}
          position={[w.x, plinthHeight + floorHeight * 0.48, halfD + 0.02]}
          width={w.width}
          height={w.height}
          materials={materials}
          warmInterior={i === 0}
        />
      ))}

      {/* Upper-Floor Front Windows */}
      {floors > 1 &&
        (config.upperWindows || []).map((w, i) => {
          const upperZ = halfD - upperSetback * 0.55
          return (
            <ArchitecturalWindow
              key={`uw-${i}`}
              position={[w.x, plinthHeight + floorHeight * 1.48, upperZ]}
              width={w.width}
              height={w.height}
              materials={materials}
              warmInterior={i % 2 === 1}
            />
          )
        })}

      {/* Architectural Balconies */}
      {(config.balconies || []).map((b, i) => (
        <Balcony
          key={`bal-${i}`}
          {...b}
          floorHeight={floorHeight}
          plinthHeight={plinthHeight}
          facadeZ={halfD - upperSetback * 0.35}
          materials={materials}
        />
      ))}

      {/* Vertical Walnut Louver Privacy Screens */}
      {(config.louverScreens || []).map((l, i) => (
        <LouverScreen
          key={`lv-${i}`}
          {...l}
          floorHeight={floorHeight}
          plinthHeight={plinthHeight}
          facadeZ={halfD - upperSetback * 0.25}
          materials={materials}
        />
      ))}

      {/* Complete Side & Rear Windows so 360° Orbit Inspection Looks Architectural */}
      {[-1, 1].map((side) => (
        <group key={`side-win-${side}`}>
          <ArchitecturalWindow
            position={[side * (halfW + 0.02), plinthHeight + floorHeight * 0.48, -0.4]}
            rotation={[0, side * (Math.PI / 2), 0]}
            width={2.6}
            height={1.85}
            materials={materials}
          />
          {floors > 1 && (
            <ArchitecturalWindow
              position={[side * (halfW - upperSetback * 0.4), plinthHeight + floorHeight * 1.48, -0.4]}
              rotation={[0, side * (Math.PI / 2), 0]}
              width={2.4}
              height={1.8}
              materials={materials}
            />
          )}
        </group>
      ))}
      <ArchitecturalWindow
        position={[-width * 0.24, plinthHeight + floorHeight * 0.48, -halfD - 0.02]}
        rotation={[0, Math.PI, 0]}
        width={2.8}
        height={1.9}
        materials={materials}
      />
      <ArchitecturalWindow
        position={[width * 0.24, plinthHeight + floorHeight * 0.48, -halfD - 0.02]}
        rotation={[0, Math.PI, 0]}
        width={2.8}
        height={1.9}
        materials={materials}
      />

      {/* Main Entrance, Hinged Front Door & Interactive Doorbell */}
      <HouseEntrance
        entrance={entrance}
        plinthHeight={plinthHeight}
        facadeZ={halfD}
        materials={materials}
        entranceState={entranceState}
        representativeAnimState={representativeAnimState}
        walkWaypoints={walkWaypoints}
        walkDurationSec={walkDurationSec}
        greetingSeq={greetingSeq}
        onWalkComplete={onWalkComplete}
        onDoorbellPress={onDoorbellPress}
      />
    </group>
  )
}
