import { memo } from 'react'
import { FAMILY_STATES, getActiveFamilyMembers } from '../../constants/familyConfig'
import { FamilyCharacterModel } from './FamilyCharacterModel'

/**
 * Renders optional, home-type-appropriate family members inside the Living Room
 * (Step 8). Never blocks the camera path or overlaps existing furniture.
 */
export const FamilyMembers = memo(function FamilyMembers({
  visible = false,
  selectedHomeType = '2bhk',
  hostState = FAMILY_STATES.IDLE,
}) {
  if (!visible) return null

  const members = getActiveFamilyMembers(selectedHomeType)

  return (
    <group name="aureva-family-members">
      {members.map((member) => {
        const state =
          member.archetype === 'elder' ? FAMILY_STATES.SEATED_IDLE : hostState
        return (
          <group
            key={member.id}
            name={member.id}
            position={member.position}
            rotation={[0, member.rotationY, 0]}
            userData={{
              characterId: member.id,
              displayName: member.displayName,
              role: member.role,
            }}
          >
            <FamilyCharacterModel member={member} state={state} />
          </group>
        )
      })}
    </group>
  )
})
