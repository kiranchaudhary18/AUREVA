import { memo } from 'react'
import { HouseStructure } from '../components/house/HouseStructure'
import { Bedroom } from '../components/house/rooms/Bedroom'
import { DiningRoom } from '../components/house/rooms/DiningRoom'
import { LivingRoom } from '../components/house/rooms/LivingRoom'
import { Workspace } from '../components/house/rooms/Workspace'
import { useHouseMaterials } from '../hooks/useHouseMaterials'

/**
 * Complete 4-room luxury architectural dollhouse scene with interactive
 * room selection, hover states, and clean label visibility per camera mode.
 */
export const MainHouseScene = memo(function MainHouseScene({
  navigationMode = 'overview',
  selectedRoomId = null,
  hoveredRoomId = null,
  onSelectRoom,
  onRoomHoverChange,
  furnitureInteraction,
  showConsultantInLivingRoom = false,
  consultantAnimState = 'greeting',
  showFamilyMembers = false,
  familyHostState = 'idle',
  refreshmentSelection = null,
  selectedHomeType = null,
  activeTourSceneRoomId = null,
}) {
  const materials = useHouseMaterials()
  const isOverview = navigationMode === 'overview' && !selectedRoomId

  const roomProps = (roomId) => ({
    materials,
    isSelected: selectedRoomId === roomId,
    isHovered: hoveredRoomId === roomId,
    // Show all floating labels in overview; hide labels inside room interior so view stays clean
    showLabel: isOverview,
    // Allow floor clicks in overview so dragging/orbiting inside an active room feels effortless
    isInteractive: isOverview,
    onSelect: () => onSelectRoom?.(roomId),
    onHoverChange: (hovering) => onRoomHoverChange?.(roomId, hovering),
    furnitureInteraction,
  })

  return (
    <group name="aureva-dollhouse-root">
      <HouseStructure materials={materials} />
      <LivingRoom
        {...roomProps('living-room')}
        showConsultantInLivingRoom={
          showConsultantInLivingRoom || activeTourSceneRoomId === 'living-room'
        }
        consultantAnimState={consultantAnimState}
        showFamilyMembers={showFamilyMembers}
        familyHostState={familyHostState}
        refreshmentSelection={refreshmentSelection}
        selectedHomeType={selectedHomeType}
      />
      <DiningRoom
        {...roomProps('dining-room')}
        showConsultantInDining={activeTourSceneRoomId === 'dining-room'}
      />
      <Bedroom
        {...roomProps('bedroom')}
        showConsultantInBedroom={activeTourSceneRoomId === 'bedroom'}
      />
      <Workspace
        {...roomProps('workspace')}
        showConsultantInWorkspace={activeTourSceneRoomId === 'workspace'}
      />
    </group>
  )
})
