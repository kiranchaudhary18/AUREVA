import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/**
 * Shared, memoized PBR material pool for the AUREVA 3D House Exterior (Step 4).
 * Strictly harmonized to Warm Cream, Soft Beige, Walnut Brown, Deep Walnut, and Rich Charcoal,
 * with understated natural stone and olive/sage foliage accents. Disposes safely on unmount.
 */
export function useExteriorMaterials() {
  const materials = useMemo(() => {
    const create = (params) => new THREE.MeshStandardMaterial(params)

    return {
      plasterMain: create({ color: '#F1EAE0', roughness: 0.92, metalness: 0.01 }),
      plasterWarm: create({ color: '#E4D5C2', roughness: 0.88, metalness: 0.01 }),
      plasterAccent: create({ color: '#D8C7B2', roughness: 0.9, metalness: 0.01 }),
      plinthStone: create({ color: '#CFC1AE', roughness: 0.84, metalness: 0.02 }),
      stoneFloor: create({ color: '#DCD0BF', roughness: 0.78, metalness: 0.02 }),
      stoneStep: create({ color: '#C9B8A3', roughness: 0.82, metalness: 0.02 }),
      walnutCladding: create({ color: '#A47C59', roughness: 0.58, metalness: 0.04 }),
      deepWalnutDoor: create({ color: '#684B38', roughness: 0.48, metalness: 0.06 }),
      charcoal: create({ color: '#29251F', roughness: 0.46, metalness: 0.25 }),
      brass: create({ color: '#B89768', roughness: 0.28, metalness: 0.82 }),
      windowGlass: new THREE.MeshPhysicalMaterial({
        color: '#8D9894',
        roughness: 0.1,
        metalness: 0.1,
        reflectivity: 0.85,
        transparent: true,
        opacity: 0.62,
      }),
      warmWindowGlass: create({
        color: '#EAD8BE',
        emissive: '#E3B982',
        emissiveIntensity: 0.38,
        roughness: 0.25,
        metalness: 0.05,
      }),
      balconyGlass: new THREE.MeshPhysicalMaterial({
        color: '#CFD7D3',
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
      warmGlow: create({
        color: '#FFF1D4',
        emissive: '#FFD08A',
        emissiveIntensity: 1.55,
        roughness: 0.3,
      }),
      ground: create({ color: '#DDD3C4', roughness: 0.96, metalness: 0.0 }),
      lawn: create({ color: '#A2A88B', roughness: 0.95, metalness: 0.0 }),
      foliageDark: create({ color: '#6D7759', roughness: 0.88, metalness: 0.0 }),
      foliageLight: create({ color: '#879171', roughness: 0.86, metalness: 0.0 }),
      bark: create({ color: '#5D4838', roughness: 0.92, metalness: 0.0 }),
      water: new THREE.MeshPhysicalMaterial({
        color: '#9BA9A4',
        roughness: 0.08,
        metalness: 0.15,
        reflectivity: 0.9,
        transparent: true,
        opacity: 0.82,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m?.dispose?.())
    }
  }, [materials])

  return materials
}
