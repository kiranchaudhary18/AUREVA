import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EXPLORE_COLORS } from '../constants/sceneConfig'

/**
 * Shared memoized material pool reused across all four rooms and architectural
 * elements to minimize GPU shader switches and ensure clean disposal on unmount.
 */
export function useHouseMaterials() {
  const materials = useMemo(() => {
    const createStd = (params) => new THREE.MeshStandardMaterial(params)

    return {
      plaster: createStd({
        color: EXPLORE_COLORS.plasterLight,
        roughness: 0.93,
        metalness: 0.01,
      }),
      plasterWarm: createStd({
        color: EXPLORE_COLORS.plasterWarm,
        roughness: 0.92,
        metalness: 0.01,
      }),
      outerWall: createStd({
        color: EXPLORE_COLORS.beige,
        roughness: 0.95,
        metalness: 0.0,
      }),
      slab: createStd({
        color: EXPLORE_COLORS.slab,
        roughness: 0.96,
        metalness: 0.0,
      }),
      oakFloor: createStd({
        color: EXPLORE_COLORS.oakFloor,
        roughness: 0.64,
        metalness: 0.03,
      }),
      walnutFloor: createStd({
        color: EXPLORE_COLORS.walnutFloor,
        roughness: 0.6,
        metalness: 0.04,
      }),
      stoneFloor: createStd({
        color: EXPLORE_COLORS.stoneFloor,
        roughness: 0.78,
        metalness: 0.02,
      }),
      oakSeam: createStd({
        color: EXPLORE_COLORS.oakGrain,
        roughness: 0.85,
        metalness: 0.0,
      }),
      stoneSeam: createStd({
        color: EXPLORE_COLORS.stoneGrout,
        roughness: 0.9,
        metalness: 0.0,
      }),
      walnut: createStd({
        color: EXPLORE_COLORS.walnut,
        roughness: 0.56,
        metalness: 0.05,
      }),
      deepWalnut: createStd({
        color: EXPLORE_COLORS.deepWalnut,
        roughness: 0.5,
        metalness: 0.06,
      }),
      charcoal: createStd({
        color: EXPLORE_COLORS.charcoal,
        roughness: 0.44,
        metalness: 0.24,
      }),
      brass: createStd({
        color: EXPLORE_COLORS.brass,
        roughness: 0.3,
        metalness: 0.78,
      }),
      linen: createStd({
        color: EXPLORE_COLORS.linen,
        roughness: 0.92,
        metalness: 0.0,
      }),
      rugWarm: createStd({
        color: EXPLORE_COLORS.rugWarm,
        roughness: 0.98,
        metalness: 0.0,
      }),
      rugSand: createStd({
        color: EXPLORE_COLORS.rugSand,
        roughness: 0.98,
        metalness: 0.0,
      }),
      zoneOutline: createStd({
        color: EXPLORE_COLORS.walnut,
        transparent: true,
        opacity: 0.22,
        roughness: 0.9,
      }),
      glass: createStd({
        color: EXPLORE_COLORS.glassTint,
        transparent: true,
        opacity: 0.24,
        roughness: 0.14,
        metalness: 0.08,
      }),
      pendantGlow: createStd({
        color: EXPLORE_COLORS.cream,
        emissive: '#F5DFB6',
        emissiveIntensity: 0.45,
        roughness: 0.7,
      }),
      downlight: createStd({
        color: '#FFF6E6',
        emissive: '#F7E3BE',
        emissiveIntensity: 0.35,
        roughness: 0.4,
      }),
      ceramic: createStd({
        color: '#E7DDD0',
        roughness: 0.72,
        metalness: 0.02,
      }),
      ceramicDark: createStd({
        color: '#8D7159',
        roughness: 0.68,
        metalness: 0.03,
      }),
      foliage: createStd({
        color: '#5F6B54',
        roughness: 0.85,
        metalness: 0.0,
      }),
      leatherWarm: createStd({
        color: '#7B5438',
        roughness: 0.48,
        metalness: 0.04,
      }),
      linenPillow: createStd({
        color: '#DFD4C4',
        roughness: 0.94,
        metalness: 0.0,
      }),
      travertine: createStd({
        color: '#E3D9CB',
        roughness: 0.82,
        metalness: 0.02,
      }),
      screenDark: createStd({
        color: '#1E1B18',
        roughness: 0.25,
        metalness: 0.4,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose?.())
    }
  }, [materials])

  return materials
}
