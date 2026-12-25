import { memo } from 'react'
import { RoundedBox } from '@react-three/drei'

/**
 * Subtle warm Indian luxury home styling details added inside the Living Room (Step 8):
 * - Sheer ivory linen curtains + matte brass rod flanking the tall West Living Window
 * - Curated minimalist framed artwork
 * - Soft hospitality serving tray + cups appearing on the coffee table when Chai/Coffee/Water is selected
 */
export const LivingRoomDecor = memo(function LivingRoomDecor({
  materials,
  refreshmentSelection = null,
}) {
  const showTray = Boolean(
    refreshmentSelection &&
      refreshmentSelection !== 'none' &&
      refreshmentSelection.showTrayProp,
  )

  return (
    <group name="living-room-editorial-decor">
      {/* === SHEER LINEN CURTAINS FLANKING WEST LIVING WINDOW === */}
      <group position={[-6.82, 1.55, 2.7]} rotation={[0, Math.PI / 2, 0]}>
        {/* Brushed brass rod */}
        <mesh position={[0, 1.05, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.brass}>
          <cylinderGeometry args={[0.022, 0.022, 3.85, 12]} />
        </mesh>
        {/* Left & Right softly gathered sheer panels */}
        {[-1.62, 1.62].map((cx) => (
          <group key={cx} position={[cx, -0.18, 0.04]}>
            {[-0.14, 0, 0.14].map((foldX) => (
              <mesh key={foldX} position={[foldX, 0, 0]} castShadow>
                <cylinderGeometry args={[0.085, 0.095, 2.48, 10]} />
                <meshStandardMaterial
                  color="#F2ECE2"
                  roughness={0.94}
                  metalness={0.0}
                  transparent
                  opacity={0.86}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* === FRAMED MINIMALIST WALL ARTWORK (behind seating on partition edge) === */}
      <group position={[-0.14, 1.68, 2.55]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Deep walnut gallery frame */}
        <mesh castShadow material={materials.deepWalnut}>
          <boxGeometry args={[1.08, 1.24, 0.045]} />
        </mesh>
        {/* Cream mat */}
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.96, 1.12]} />
          <meshStandardMaterial color="#F4EFE6" roughness={0.95} />
        </mesh>
        {/* Abstract muted walnut/terracotta geometric form */}
        <mesh position={[0, 0.04, 0.028]}>
          <circleGeometry args={[0.26, 28]} />
          <meshStandardMaterial color="#B98D68" roughness={0.92} />
        </mesh>
        <mesh position={[0.08, -0.22, 0.03]}>
          <planeGeometry args={[0.48, 0.12]} />
          <meshStandardMaterial color="#684B38" roughness={0.9} />
        </mesh>
      </group>

      {/* === HOSPITALITY SERVING TRAY & CUPS (appears neatly when Chai/Coffee/Water selected) === */}
      {showTray && (
        <group position={[-3.52, 0.448, 2.95]} name="refreshment-serving-tray">
          {/* Brushed brass tray base */}
          <RoundedBox args={[0.42, 0.022, 0.28]} radius={0.008} smoothness={2} castShadow material={materials.brass} />
          {/* Two ceramic cups / glasses */}
          {[-0.095, 0.095].map((tx) => (
            <group key={tx} position={[tx, 0.055, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.042, 0.032, 0.09, 16]} />
                <meshStandardMaterial color="#F4EFE6" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.036, 0]}>
                <cylinderGeometry args={[0.036, 0.036, 0.012, 16]} />
                <meshStandardMaterial
                  color={refreshmentSelection.cupColor || '#9E6841'}
                  roughness={0.28}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  )
})
