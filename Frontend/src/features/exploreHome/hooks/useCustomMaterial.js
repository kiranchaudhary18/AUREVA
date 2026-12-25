import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { ANIMATION_DURATIONS, GSAP_EASE } from '../constants/animationConfig'
import { prefersReducedMotion } from '../utils/webglSupport'

/**
 * Provides a persistent cloned material that smoothly interpolates color,
 * roughness, and metalness via GSAP when switching swatches (zero flickering
 * or model reload). Returns the untouched shared `baseMaterial` until first
 * customized, and disposes owned resources safely on unmount.
 */
export function useCustomMaterial(baseMaterial, override) {
  const [activeMaterial, setActiveMaterial] = useState(baseMaterial)
  const cloneRef = useRef(null)
  const tweenRef = useRef(null)

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill()
      tweenRef.current = null
    }

    if (!baseMaterial) return undefined

    // No override active: animate back to base material if a clone exists, else keep shared base
    if (!override?.color) {
      if (!cloneRef.current) {
        setActiveMaterial(baseMaterial)
        return undefined
      }
      const targetColor = baseMaterial.color
      if (prefersReducedMotion()) {
        cloneRef.current.color.copy(targetColor)
        cloneRef.current.roughness = baseMaterial.roughness
        cloneRef.current.metalness = baseMaterial.metalness
        return undefined
      }
      tweenRef.current = gsap.to(cloneRef.current.color, {
        r: targetColor.r,
        g: targetColor.g,
        b: targetColor.b,
        duration: ANIMATION_DURATIONS.materialLerp,
        ease: GSAP_EASE.material,
      })
      cloneRef.current.roughness = baseMaterial.roughness
      cloneRef.current.metalness = baseMaterial.metalness
      return undefined
    }

    if (!cloneRef.current) {
      cloneRef.current = baseMaterial.clone()
      setActiveMaterial(cloneRef.current)
    }

    const nextColor = new THREE.Color(override.color)
    const mat = cloneRef.current

    if (prefersReducedMotion()) {
      mat.color.copy(nextColor)
      if (typeof override.roughness === 'number') mat.roughness = override.roughness
      if (typeof override.metalness === 'number') mat.metalness = override.metalness
      mat.needsUpdate = true
      return undefined
    }

    const tl = gsap.timeline()
    tl.to(
      mat.color,
      {
        r: nextColor.r,
        g: nextColor.g,
        b: nextColor.b,
        duration: ANIMATION_DURATIONS.materialLerp,
        ease: GSAP_EASE.material,
      },
      0,
    )
    if (typeof override.roughness === 'number') {
      tl.to(
        mat,
        {
          roughness: override.roughness,
          duration: ANIMATION_DURATIONS.materialLerp,
          ease: GSAP_EASE.material,
        },
        0,
      )
    }
    if (typeof override.metalness === 'number') {
      tl.to(
        mat,
        {
          metalness: override.metalness,
          duration: ANIMATION_DURATIONS.materialLerp,
          ease: GSAP_EASE.material,
        },
        0,
      )
    }
    tweenRef.current = tl
    return undefined
  }, [baseMaterial, override?.color, override?.roughness, override?.metalness])

  useEffect(() => {
    return () => {
      if (tweenRef.current) tweenRef.current.kill()
      cloneRef.current?.dispose?.()
      cloneRef.current = null
    }
  }, [])

  return activeMaterial || baseMaterial
}
