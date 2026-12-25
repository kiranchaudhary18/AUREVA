import { CHARACTER_STATES } from '../../../constants/characterConfig'
import { CONSULTANT_ROOM_WAYPOINTS } from '../../../constants/roomTourConfig'
import { ROOM_LAYOUTS } from '../../../constants/houseLayout'
import { AUREVARepresentative } from '../../characters/AUREVARepresentative'
import { WorkspaceFurniture } from '../../furniture/WorkspaceFurniture'
import { RoomFloor } from '../RoomFloor'
import { RoomLabel } from '../RoomLabel'

/**
 * Rear-right Home Workspace shell with rich walnut-tone timber floor,
 * architectural acoustic panel behind desk zone, ceiling task light anchor,
 * and pre-mapped desk, chair, bookshelf & storage placement zones.
 */
export function Workspace({
  materials,
  isSelected = false,
  isHovered = false,
  showLabel = true,
  isInteractive = true,
  onSelect,
  onHoverChange,
  furnitureInteraction,
  showConsultantInWorkspace = false,
}) {
  const layout = ROOM_LAYOUTS.workspace
  const [w, d] = layout.size
  const zones = layout.placementZones

  return (
    <group name="room-workspace">
      <RoomFloor
        name="floor-workspace"
        position={layout.center}
        width={w - 0.14}
        depth={d - 0.14}
        floorMaterial={materials.walnutFloor}
        seamMaterial={materials.oakSeam}
        pattern="wood"
        isInteractive={isInteractive}
        isHovered={isHovered}
        isSelected={isSelected}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      />

      {/* Subtle warm workspace mat */}
      <mesh
        position={[3.65, 0.02, -4.15]}
        receiveShadow
        material={materials.rugWarm}
        name="workspace-rug"
      >
        <boxGeometry args={[2.8, 0.02, 2.0]} />
      </mesh>

      {/* Architectural trim frame along east window wall */}
      <mesh position={[6.88, 1.35, -2.55]} receiveShadow material={materials.beige}>
        <boxGeometry args={[0.04, 2.25, 2.2]} />
      </mesh>

      {/* Ceiling light marker */}
      <mesh position={[3.65, 2.58, -3.55]} material={materials.downlight}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 18]} />
      </mesh>

      {/* Detailed Workspace furniture collection */}
      <WorkspaceFurniture materials={materials} {...furnitureInteraction} />

      <AUREVARepresentative
        visible={showConsultantInWorkspace}
        positionOverride={CONSULTANT_ROOM_WAYPOINTS.workspace.position}
        rotationYOverride={CONSULTANT_ROOM_WAYPOINTS.workspace.rotationY}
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
