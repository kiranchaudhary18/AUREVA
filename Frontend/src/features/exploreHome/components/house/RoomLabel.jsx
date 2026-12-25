import { Billboard, Text } from '@react-three/drei'
import { EXPLORE_COLORS } from '../../constants/sceneConfig'

/**
 * Interactive floating room label that faces the camera, highlights on hover/selection,
 * and allows clicking to smoothly enter the room (ignoring orbit drags via delta check).
 */
export function RoomLabel({
  text,
  position,
  visible = true,
  isHovered = false,
  isSelected = false,
  onSelect,
  onHoverChange,
}) {
  if (!visible) return null

  const active = isHovered || isSelected

  return (
    <Billboard
      position={[position[0], active ? position[1] + 0.08 : position[1], position[2]]}
      follow
      lockX={false}
      lockY={false}
      lockZ={false}
    >
      <Text
        fontSize={active ? 0.31 : 0.27}
        letterSpacing={0.22}
        color={active ? EXPLORE_COLORS.deepWalnut : EXPLORE_COLORS.charcoal}
        anchorX="center"
        anchorY="middle"
        outlineWidth={active ? 0.036 : 0.028}
        outlineColor={EXPLORE_COLORS.cream}
        material-toneMapped={false}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHoverChange?.(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          onHoverChange?.(false)
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 6) return
          onSelect?.()
        }}
      >
        {text}
      </Text>
    </Billboard>
  )
}
