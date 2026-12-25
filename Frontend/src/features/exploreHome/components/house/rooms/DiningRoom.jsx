import { CHARACTER_STATES } from '../../../constants/characterConfig'
import { CONSULTANT_ROOM_WAYPOINTS } from '../../../constants/roomTourConfig'
import { ROOM_LAYOUTS } from '../../../constants/houseLayout'
import { AUREVARepresentative } from '../../characters/AUREVARepresentative'
import { DiningRoomFurniture } from '../../furniture/DiningRoomFurniture'
import { RoomFloor } from '../RoomFloor'
import { RoomLabel } from '../RoomLabel'

/**
 * Front-right Dining Room shell with travertine-tone stone tile floor,
 * sculptural brass-and-linen pendant fixture above table zone, sideboard zone,
 * and pre-mapped dining chair placement markers.
 */
export function DiningRoom({
  materials,
  isSelected = false,
  isHovered = false,
  showLabel = true,
  isInteractive = true,
  onSelect,
  onHoverChange,
  furnitureInteraction,
  showConsultantInDining = false,
}) {
  const layout = ROOM_LAYOUTS['dining-room']
  const [w, d] = layout.size
  const zones = layout.placementZones

  return (
    <group name="room-dining-room">
      <RoomFloor
        name="floor-dining-room"
        position={layout.center}
        width={w - 0.14}
        depth={d - 0.14}
        floorMaterial={materials.stoneFloor}
        seamMaterial={materials.stoneSeam}
        pattern="stone"
        isInteractive={isInteractive}
        isHovered={isHovered}
        isSelected={isSelected}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />

      {/* Architectural linear pendant fixture hanging above the dining zone */}
      <group position={[3.35, 2.48, 2.85]} name="dining-pendant">
        <mesh position={[-0.45, 0.34, 0]} material={materials.charcoal}>
          <cylinderGeometry args={[0.012, 0.012, 0.68, 8]} />
        </mesh>
        <mesh position={[0.45, 0.34, 0]} material={materials.charcoal}>
          <cylinderGeometry args={[0.012, 0.012, 0.68, 8]} />
        </mesh>
        <mesh material={materials.brass}>
          <boxGeometry args={[1.45, 0.055, 0.14]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} material={materials.pendantGlow}>
          <boxGeometry args={[1.38, 0.03, 0.1]} />
        </mesh>
      </group>

      {/* Detailed Dining Room furniture collection */}
      <DiningRoomFurniture materials={materials} {...furnitureInteraction} />

      <AUREVARepresentative
        visible={showConsultantInDining}
        positionOverride={CONSULTANT_ROOM_WAYPOINTS['dining-room'].position}
        rotationYOverride={CONSULTANT_ROOM_WAYPOINTS['dining-room'].rotationY}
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
