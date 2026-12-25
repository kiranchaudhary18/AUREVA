import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CHARACTER_STATES, resolveClipName } from '../../constants/characterConfig'
import { prefersReducedMotion } from '../../utils/webglSupport'

/**
 * Reusable GLTF skeletal animation controller wrapping Drei `useAnimations` outputs.
 * - Maps logical states (`idle`, `greeting`, `walking`, `talking`, `gesturing`) to real clips.
 * - Prevents overlapping/conflicting animation actions via smooth cross-fades.
 * - Stops cleanly on unmount without leaking mixer bindings.
 * - Reports missing clips honestly (`hasRealClip: false`) instead of faking them.
 */
export function useCharacterAnimationController({
  actions = {},
  names = [],
  state = CHARACTER_STATES.IDLE,
  clipAliases = null,
  fadeDuration = 0.28,
}) {
  const activeActionRef = useRef(null)
  const activeNameRef = useRef(null)

  const resolvedClipName = useMemo(() => {
    if (clipAliases?.[state]) {
      const target = String(clipAliases[state]).toLowerCase()
      const hit = names.find((n) => String(n).toLowerCase().includes(target))
      if (hit) return hit
    }
    return (
      resolveClipName(names, state) ||
      resolveClipName(names, CHARACTER_STATES.IDLE) ||
      null
    )
  }, [names, state, clipAliases])

  useEffect(() => {
    if (!resolvedClipName || !actions[resolvedClipName]) {
      return undefined
    }

    const nextAction = actions[resolvedClipName]
    if (activeActionRef.current === nextAction) {
      return undefined
    }

    const isOneShot = state === CHARACTER_STATES.GREETING
    const reduced = prefersReducedMotion()
    const effectiveFade = reduced ? 0.05 : fadeDuration

    nextAction.reset()
    if (isOneShot) {
      nextAction.setLoop(THREE.LoopOnce, 1)
      nextAction.clampWhenFinished = true
    } else {
      nextAction.setLoop(THREE.LoopRepeat, Infinity)
      nextAction.clampWhenFinished = false
    }

    if (activeActionRef.current) {
      activeActionRef.current.fadeOut(effectiveFade)
    }

    nextAction.fadeIn(effectiveFade).play()
    activeActionRef.current = nextAction
    activeNameRef.current = resolvedClipName

    return undefined
  }, [actions, resolvedClipName, state, fadeDuration])

  useEffect(() => {
    return () => {
      Object.values(actions || {}).forEach((action) => {
        try {
          action?.stop?.()
        } catch {
          // Ignore teardown errors
        }
      })
      activeActionRef.current = null
      activeNameRef.current = null
    }
  }, [actions])

  return {
    activeClipName: activeNameRef.current || resolvedClipName,
    hasRealClip: Boolean(resolvedClipName && actions[resolvedClipName]),
    availableClips: names,
  }
}
