import { RoundedBox } from '@react-three/drei'
import { CHARACTER_STATES } from '../../../constants/characterConfig'
import { FAMILY_STATES } from '../../../constants/familyConfig'
import { ROOM_LAYOUTS } from '../../../constants/houseLayout'
import { getWelcomeWaypoints } from '../../../constants/welcomeFlow'
import { AUREVARepresentative } from '../../characters/AUREVARepresentative'
import { FamilyMembers } from '../../characters/FamilyMembers'
import { LivingRoomFurniture } from '../../furniture/LivingRoomFurniture'
import { LivingRoomDecor } from '../LivingRoomDecor'
import { RoomFloor } from '../RoomFloor'
import { RoomLabel } from '../RoomLabel'

/**
 * Front-left Living Room shell with oak flooring, seating rug, media feature wall,
 * ceiling downlight marker, and configured future furniture placement zones.
 */
export function LivingRoom({
  materials,
  isSelected = false,
  isHovered = false,
  showLabel = true,
  isInteractive = true,
  onSelect,
  onHoverChange,
  furnitureInteraction,
  showConsultantInLivingRoom = false,
  consultantAnimState = CHARACTER_STATES.GREETING,
  showFamilyMembers = false,
  familyHostState = FAMILY_STATES.IDLE,
  refreshmentSelection = null,
  selectedHomeType = null,
}) {
  const layout = ROOM_LAYOUTS['living-room']
  const [w, d] = layout.size
  const waypoints = getWelcomeWaypoints(selectedHomeType || '2bhk', 0)

  return (
    <group name="room-living-room">
      <RoomFloor
        name="floor-living-room"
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

      {/* Woven seating area rug */}
      <mesh
        position={[-3.65, 0.02, 2.55]}
        receiveShadow
        material={materials.rugWarm}
        name="living-rug"
      >
        <boxGeometry args={[4.4, 0.02, 3.1]} />
      </mesh>

      {/* Architectural slatted media/TV wall accent along south cutaway corner */}
      <group position={[-3.55, 0, 5.25]} name="living-media-feature">
        <RoundedBox
          args={[2.75, 0.44, 0.24]}
          radius={0.02}
          smoothness={2}
          position={[0, 0.22, 0]}
          castShadow
          receiveShadow
          material={materials.deepWalnut}
        />
        <mesh position={[0, 0.47, 0]} receiveShadow material={materials.walnut}>
          <boxGeometry args={[2.8, 0.05, 0.28]} />
        </mesh>
      </group>

      {/* Subtle architectural ceiling light anchor */}
      <mesh position={[-3.55, 2.58, 2.45]} material={materials.downlight}>
        <cylinderGeometry args={[0.14, 0.14, 0.03, 18]} />
      </mesh>

      {/* Detailed Living Room furniture collection */}
      <LivingRoomFurniture materials={materials} {...furnitureInteraction} />

      {/* Warm occupied Indian home styling & optional refreshment tray (Step 8) */}
      <LivingRoomDecor
        materials={materials}
        refreshmentSelection={refreshmentSelection}
      />

      {/* Optional Family Members (Step 8 — separate from consultant) */}
      <FamilyMembers
        visible={showFamilyMembers}
        selectedHomeType={selectedHomeType || '2bhk'}
        hostState={familyHostState}
      />

      {/* AUREVA Representative welcoming visitor inside Living Room (Steps 7–9) */}
      <AUREVARepresentative
        visible={showConsultantInLivingRoom}
        positionOverride={waypoints.livingRoomSpot}
        rotationYOverride={waypoints.livingRoomFacingY}
        animationStateOverride={consultantAnimState}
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
