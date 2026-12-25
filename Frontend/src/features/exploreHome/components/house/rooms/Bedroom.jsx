import { CHARACTER_STATES } from '../../../constants/characterConfig'
import { CONSULTANT_ROOM_WAYPOINTS } from '../../../constants/roomTourConfig'
import { ROOM_LAYOUTS } from '../../../constants/houseLayout'
import { AUREVARepresentative } from '../../characters/AUREVARepresentative'
import { BedroomFurniture } from '../../furniture/BedroomFurniture'
import { RoomFloor } from '../RoomFloor'
import { RoomLabel } from '../RoomLabel'

/**
 * Rear-left Bedroom shell with slatted deep walnut feature wall behind bed zone,
 * serene area rug, wardrobe niche trim, and pre-mapped furniture placement zones.
 */
export function Bedroom({
  materials,
  isSelected = false,
  isHovered = false,
  showLabel = true,
  isInteractive = true,
  onSelect,
  onHoverChange,
  furnitureInteraction,
  showConsultantInBedroom = false,
}) {
  const layout = ROOM_LAYOUTS.bedroom
  const [w, d] = layout.size
  const zones = layout.placementZones

  return (
    <group name="room-bedroom">
      <RoomFloor
        name="floor-bedroom"
        position={layout.center}
        width={w - 0.14}
        depth={d - 0.14}
        floorMaterial={materials.oakFloor}
        seamMaterial={materials.oakSeam}
        pattern="wood"
        isInteractive={isInteractive}
        isHovered={isHovered}
        isSelected={isSelected}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />

      {/* Soft bedroom area rug */}
      <mesh
        position={[-3.75, 0.02, -3.95]}
        receiveShadow
        material={materials.rugSand}
        name="bedroom-rug"
      >
        <boxGeometry args={[3.8, 0.02, 2.7]} />
      </mesh>

      {/* Decorative slatted walnut headboard wall accent (North interior face) */}
      <group position={[-3.75, 0, -5.52]} name="bedroom-feature-wall">
        <mesh position={[0, 1.0, 0]} receiveShadow material={materials.walnut}>
          <boxGeometry args={[3.8, 1.15, 0.05]} />
        </mesh>
        {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((x) => (
          <mesh
            key={x}
            position={[x, 1.0, 0.035]}
            castShadow
            material={materials.deepWalnut}
          >
            <boxGeometry args={[0.06, 1.15, 0.03]} />
          </mesh>
        ))}
      </group>

      {/* Subtle wardrobe niche plinth */}
      <mesh position={[-6.42, 0.04, -2.25]} receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.68, 0.08, 2.3]} />
      </mesh>

      {/* Detailed Bedroom furniture collection */}
      <BedroomFurniture materials={materials} {...furnitureInteraction} />

      <AUREVARepresentative
        visible={showConsultantInBedroom}
        positionOverride={CONSULTANT_ROOM_WAYPOINTS.bedroom.position}
        rotationYOverride={CONSULTANT_ROOM_WAYPOINTS.bedroom.rotationY}
        animationStateOverride={CHARACTER_STATES.IDLE}
      />

      <RoomLabel
        text={layout.label}
        position={layout.labelPosition}
        visible={showLabel}
        isHovered={isHovered}
        isSelected={isSelected}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />
    </group>
  )
}
