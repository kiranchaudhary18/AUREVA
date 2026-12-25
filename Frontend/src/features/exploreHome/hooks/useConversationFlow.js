import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CONVERSATION_STEPS,
  CONVERSATION_STORAGE_KEY,
  createInitialConversationState,
  formatPreferenceSummary,
  getStepByIndex,
  hasStepAnswer,
  sanitizeConversationState,
  toggleConversationOption,
} from '../constants/conversationConfig'
import { sendConsultationMessage } from '../services/consultationAIService'

function readStoredPreferences(fallbackExperience) {
  if (typeof window === 'undefined') {
    return createInitialConversationState(fallbackExperience)
  }
  try {
    const raw = window.sessionStorage.getItem(CONVERSATION_STORAGE_KEY)
    if (!raw) return createInitialConversationState(fallbackExperience)
    return sanitizeConversationState(JSON.parse(raw), fallbackExperience)
  } catch {
    return createInitialConversationState(fallbackExperience)
  }
}

function writeStoredPreferences(state) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(CONVERSATION_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

/**
 * Centralized conversation flow controller & preference state hook (Step 9).
 * Persists preferences across room navigation and refreshes within the visit session,
 * guards against duplicate submissions, and drives subtle talking-to-idle timing.
 */
export function useConversationFlow({ homeExperienceType = null } = {}) {
  const [state, setState] = useState(() =>
    readStoredPreferences(homeExperienceType),
  )
  const [isOpen, setIsOpen] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [messages, setMessages] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [chatError, setChatError] = useState('')

  const actionLockRef = useRef(false)
  const sendLockRef = useRef(false)
  const unlockTimerRef = useRef(null)
  const speakTimerRef = useRef(null)

  // Keep homeExperienceType synced without wiping prior answers
  useEffect(() => {
    if (!homeExperienceType) return
    setState((prev) =>
      prev.homeExperienceType === homeExperienceType
        ? prev
        : { ...prev, homeExperienceType },
    )
  }, [homeExperienceType])

  useEffect(() => {
    writeStoredPreferences(state)
  }, [state])

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current)
    }
  }, [])

  const triggerBriefSpeakingBeat = useCallback((ms = 1400) => {
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current)
    setIsSpeaking(true)
    speakTimerRef.current = setTimeout(() => {
      setIsSpeaking(false)
      speakTimerRef.current = null
    }, ms)
  }, [])

  const acquireLock = useCallback((ms = 220) => {
    if (actionLockRef.current) return false
    actionLockRef.current = true
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    unlockTimerRef.current = setTimeout(() => {
      actionLockRef.current = false
      unlockTimerRef.current = null
    }, ms)
    return true
  }, [])

  const currentStep = getStepByIndex(state.currentStepIndex)

  const openConversation = useCallback(() => {
    setIsOpen(true)
    if (!state.isCompleted && !state.isSummaryView) {
      triggerBriefSpeakingBeat(1600)
    }
  }, [state.isCompleted, state.isSummaryView, triggerBriefSpeakingBeat])

  const closeConversation = useCallback(() => {
    setIsOpen(false)
    setIsSpeaking(false)
  }, [])

  const selectOption = useCallback((stepId, optionId) => {
    const step = CONVERSATION_STEPS.find((s) => s.id === stepId)
    if (!step) return
    // Representative pauses speaking while visitor actively picks an answer
    setIsSpeaking(false)
    setState((prev) => {
      const nextValue = toggleConversationOption(step, prev[step.id], optionId)
      return {
        ...prev,
        [step.id]: nextValue,
      }
    })
  }, [])

  const goNext = useCallback(() => {
    if (!acquireLock()) return false
    setState((prev) => {
      const step = getStepByIndex(prev.currentStepIndex)
      if (!step) return prev
      if (!hasStepAnswer(step, prev[step.id])) return prev

      const nextCompleted = Array.from(new Set([...prev.completedSteps, step.id]))
      const nextSkipped = prev.skippedSteps.filter((id) => id !== step.id)

      if (prev.currentStepIndex >= CONVERSATION_STEPS.length - 1) {
        return {
          ...prev,
          completedSteps: nextCompleted,
          skippedSteps: nextSkipped,
          isSummaryView: true,
        }
      }

      return {
        ...prev,
        completedSteps: nextCompleted,
        skippedSteps: nextSkipped,
        currentStepIndex: prev.currentStepIndex + 1,
        isSummaryView: false,
      }
    })
    triggerBriefSpeakingBeat(1350)
    return true
  }, [acquireLock, triggerBriefSpeakingBeat])

  const skipQuestion = useCallback(() => {
    if (!acquireLock()) return false
    setState((prev) => {
      const step = getStepByIndex(prev.currentStepIndex)
      if (!step) return prev
      const nextSkipped = Array.from(new Set([...prev.skippedSteps, step.id]))
      const nextCompleted = prev.completedSteps.filter((id) => id !== step.id)

      if (prev.currentStepIndex >= CONVERSATION_STEPS.length - 1) {
        return {
          ...prev,
          completedSteps: nextCompleted,
          skippedSteps: nextSkipped,
          isSummaryView: true,
        }
      }

      return {
        ...prev,
        completedSteps: nextCompleted,
        skippedSteps: nextSkipped,
        currentStepIndex: prev.currentStepIndex + 1,
        isSummaryView: false,
      }
    })
    triggerBriefSpeakingBeat(1150)
    return true
  }, [acquireLock, triggerBriefSpeakingBeat])

  const goBack = useCallback(() => {
    if (!acquireLock()) return false
    setState((prev) => {
      if (prev.isSummaryView) {
        return {
          ...prev,
          isSummaryView: false,
          currentStepIndex: CONVERSATION_STEPS.length - 1,
        }
      }
      if (prev.currentStepIndex <= 0) return prev
      return {
        ...prev,
        currentStepIndex: prev.currentStepIndex - 1,
      }
    })
    setIsSpeaking(false)
    return true
  }, [acquireLock])

  const editPreferences = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isSummaryView: false,
      isCompleted: false,
      currentStepIndex: 0,
    }))
    setIsOpen(true)
    triggerBriefSpeakingBeat(1100)
  }, [triggerBriefSpeakingBeat])

  const completeAndContinueTour = useCallback(() => {
    if (!acquireLock()) return false
    setState((prev) => ({
      ...prev,
      isSummaryView: false,
      isCompleted: true,
    }))
    setIsOpen(false)
    setIsSpeaking(false)
    return true
  }, [acquireLock])

  const sendNaturalMessage = useCallback(
    async (rawText, { homeType = '', currentRoom = null } = {}) => {
      const clean = String(rawText || '').trim()
      if (!clean || sendLockRef.current) return { ok: false, duplicate: true }

      sendLockRef.current = true
      setIsSendingMessage(true)
      setChatError('')
      setIsSpeaking(false)

      const userMsg = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: clean,
      }
      setMessages((prev) => [...prev.slice(-9), userMsg])

      try {
        const res = await sendConsultationMessage({
          message: clean,
          preferences: state,
          homeType,
          currentRoom,
          history: messages,
        })

        if (!res.ok) {
          if (!res.canceled) {
            setChatError(
              res.error || 'Unable to reach our consultant right now. Please try again.',
            )
          }
          return res
        }

        const assistantMsg = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          providerUsed: res.providerUsed,
        }
        setMessages((prev) => [...prev.slice(-9), assistantMsg])
        setRecommendations(res.recommendations || [])

        // Merge ONLY clearly extracted preference updates without wiping unrelated prior answers
        const extracted = res.updatedPreferences || {}
        if (Object.keys(extracted).length > 0) {
          setState((prev) => {
            const next = { ...prev }
            if (extracted.interiorStyle) next.interiorStyle = extracted.interiorStyle
            if (extracted.budgetRange) next.budgetRange = extracted.budgetRange
            if (
              Array.isArray(extracted.furnitureCategories) &&
              extracted.furnitureCategories.length > 0
            ) {
              next.furnitureCategories = Array.from(
                new Set([
                  ...prev.furnitureCategories,
                  ...extracted.furnitureCategories,
                ]),
              )
            }
            if (
              Array.isArray(extracted.colorPreferences) &&
              extracted.colorPreferences.length > 0
            ) {
              next.colorPreferences = Array.from(
                new Set([
                  ...prev.colorPreferences.filter((c) => c !== 'explore'),
                  ...extracted.colorPreferences,
                ]),
              )
            }
            if (
              Array.isArray(extracted.specialRequirements) &&
              extracted.specialRequirements.length > 0
            ) {
              next.specialRequirements = Array.from(
                new Set([
                  ...prev.specialRequirements.filter((r) => r !== 'none'),
                  ...extracted.specialRequirements,
                ]),
              )
            }
            return next
          })
        }

        triggerBriefSpeakingBeat(1800)
        return res
      } finally {
        sendLockRef.current = false
        setIsSendingMessage(false)
      }
    },
    [messages, state, triggerBriefSpeakingBeat],
  )

  const restartConversation = useCallback(() => {
    const fresh = createInitialConversationState(homeExperienceType)
    setState(fresh)
    setMessages([])
    setRecommendations([])
    setChatError('')
    setIsOpen(true)
    triggerBriefSpeakingBeat(1400)
  }, [homeExperienceType, triggerBriefSpeakingBeat])

  const summaryItems = useMemo(() => formatPreferenceSummary(state), [state])
  const hasAnySavedPreferences =
    state.completedSteps.length > 0 || Boolean(state.isCompleted)

  return {
    preferences: state,
    currentStep,
    totalSteps: CONVERSATION_STEPS.length,
    summaryItems,
    isOpen,
    isSpeaking,
    messages,
    recommendations,
    isSendingMessage,
    chatError,
    hasAnySavedPreferences,
    openConversation,
    closeConversation,
    selectOption,
    sendNaturalMessage,
    goNext,
    goBack,
    skipQuestion,
    editPreferences,
    completeAndContinueTour,
    restartConversation,
  }
}
