import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  CONVERSATION_SUMMARY_MESSAGE,
  hasStepAnswer,
} from '../../constants/conversationConfig'
import { VOICE_LANGUAGES } from '../../constants/voiceConfig'
import { WELCOME_SPEAKER } from '../../constants/welcomeFlow'
import { AIRecommendationStrip } from './AIRecommendationStrip'

/**
 * Premium guided consultation dialogue panel (Step 9).
 * Keeps the 3D interior clearly visible while collecting interior style,
 * furniture needs, approximate budget, colour palette, and special requirements.
 */
export function ConsultationPanel({
  isOpen = false,
  preferences,
  currentStep,
  totalSteps = 5,
  summaryItems = [],
  messages = [],
  recommendations = [],
  isSendingMessage = false,
  chatError = '',
  currentRoomId = null,
  onSendMessage,
  onSelectOption,
  onNext,
  onBack,
  onSkip,
  onEditPreferences,
  onContinueTour,
  onRestart,
  onClose,
  voiceInput = null,
  voiceOutput = null,
}) {
  const prefersReducedMotion = useReducedMotion()
  const [draftMessage, setDraftMessage] = useState('')
  const lastAutoSpokenIdRef = useRef(null)

  // Populate editable draft box with recognized speech so visitor can review/edit before sending
  useEffect(() => {
    if (voiceInput?.finalTranscript) {
      setDraftMessage(voiceInput.finalTranscript)
    }
  }, [voiceInput?.finalTranscript])

  const latestAssistantReply = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant')

  // Speak new dynamic assistant replies automatically when voiceOutput is unmuted
  // (never overlaps because voiceOutput.speak cancels prior speech first).
  useEffect(() => {
    if (!isOpen || !voiceOutput || !latestAssistantReply?.content) return
    const replyKey = latestAssistantReply.id || latestAssistantReply.content
    if (lastAutoSpokenIdRef.current === replyKey) return
    lastAutoSpokenIdRef.current = replyKey
    if (!voiceOutput.isMuted && messages.some((m) => m.role === 'user')) {
      voiceOutput.speak(latestAssistantReply.content)
    }
  }, [isOpen, latestAssistantReply, messages, voiceOutput])

  if (!isOpen || !preferences) return null

  const handleChatSubmit = async (event) => {
    event.preventDefault()
    const clean = draftMessage.trim()
    if (!clean || isSendingMessage || !onSendMessage) return
    voiceInput?.stopListening?.()
    voiceOutput?.stop?.()
    setDraftMessage('')
    await onSendMessage(clean)
  }

  const isSummary = Boolean(preferences.isSummaryView)
  const stepIndex = preferences.currentStepIndex || 0
  const currentValue = currentStep ? preferences[currentStep.id] : null
  const canContinue = isSummary || hasStepAnswer(currentStep, currentValue)
  const progressPct = isSummary
    ? 100
    : Math.round(((stepIndex + 1) / Math.max(1, totalSteps)) * 100)

  return (
    <motion.section
      role="dialog"
      aria-modal="false"
      aria-label="AUREVA Home Design Consultation"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
      className="pointer-events-auto mx-auto w-full max-w-3xl overflow-hidden border border-charcoal/16 bg-cream/96 shadow-[0_24px_60px_rgba(41,37,31,0.2)] backdrop-blur-md"
    >
      {/* Progress Bar */}
      <div className="h-[3px] w-full bg-beige/70">
        <motion.div
          className="h-full bg-deep-walnut"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: EDITORIAL_EASE }}
        />
      </div>

      {/* Header: Representative Profile & Progress */}
      <div className="flex items-center justify-between gap-3 border-b border-charcoal/10 px-5 py-3.5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-deep-walnut/35 bg-beige/65 font-serif text-[0.9rem] font-medium text-deep-walnut">
            A
          </div>
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              {WELCOME_SPEAKER.name}
            </p>
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal/58">
              {isSummary
                ? 'Preference Summary'
                : `Question ${stepIndex + 1} of ${totalSteps} • ${currentStep?.eyebrow || ''}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isSummary && (
            <button
              type="button"
              onClick={onRestart}
              title="Restart consultation"
              aria-label="Restart consultation"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/14 bg-white/80 text-charcoal/65 transition-colors hover:border-deep-walnut hover:text-deep-walnut"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize consultation panel"
            title="Minimize"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal transition-colors hover:border-charcoal"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Body: Question View OR Final Summary */}
      <div className="max-h-[50dvh] overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
        <AnimatePresence mode="wait">
          {isSummary ? (
            <motion.div
              key="summary"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            >
              <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Preferences Saved</span>
              </p>

              <p className="mt-2 font-serif text-[1.22rem] font-normal leading-snug text-charcoal sm:text-[1.4rem]">
                &ldquo;{CONVERSATION_SUMMARY_MESSAGE}&rdquo;
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {summaryItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-charcoal/12 bg-white/85 px-3.5 py-2.5"
                  >
                    <dt className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-walnut">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 font-sans text-[12.5px] text-charcoal">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-3 font-sans text-[10.5px] text-charcoal/58">
                Budget shown is an approximate preference, not a final quotation.
              </p>
            </motion.div>
          ) : currentStep ? (
            <motion.div
              key={currentStep.id}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
            >
              <p className="font-serif text-[1.2rem] font-normal leading-snug text-charcoal sm:text-[1.42rem]">
                &ldquo;{currentStep.question}&rdquo;
              </p>

              {currentStep.helperNote && (
                <p className="mt-1.5 font-sans text-[11.5px] text-charcoal/62">
                  {currentStep.helperNote}
                </p>
              )}

              <div
                role="group"
                aria-label={currentStep.title}
                className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
              >
                {currentStep.options.map((opt) => {
                  const selected =
                    currentStep.selectionMode === 'single'
                      ? currentValue === opt.id
                      : Array.isArray(currentValue) && currentValue.includes(opt.id)

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSelectOption?.(currentStep.id, opt.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 border px-3.5 py-2.5 text-left font-sans text-[12px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut ${
                        selected
                          ? 'border-deep-walnut bg-deep-walnut text-cream shadow-xs'
                          : 'border-charcoal/16 bg-white/90 text-charcoal hover:border-walnut hover:bg-beige/45'
                      }`}
                    >
                      <span className="leading-snug">{opt.label}</span>
                      {selected && (
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Live AI Consultant Reply & Verified Product Recommendations (Step 10) */}
        {(latestAssistantReply || isSendingMessage || chatError || recommendations.length > 0) && (
          <div className="mt-4 border-t border-charcoal/12 pt-3.5">
            {isSendingMessage ? (
              <p className="inline-flex items-center gap-2 font-sans text-[12px] text-deep-walnut">
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.7} />
                <span>Finding matching AUREVA pieces...</span>
              </p>
            ) : chatError ? (
              <p role="alert" className="font-sans text-[12px] text-deep-walnut">
                {chatError}
              </p>
            ) : (
              latestAssistantReply && (
                <div className="space-y-2">
                  <p className="font-sans text-[12.5px] leading-relaxed text-charcoal/85">
                    <strong className="font-medium text-deep-walnut">Consultant:</strong>{' '}
                    {latestAssistantReply.content}
                  </p>
                  {voiceOutput && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {voiceOutput.isSpeaking && !voiceOutput.isPaused ? (
                        <button
                          type="button"
                          onClick={voiceOutput.pause}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                        >
                          <Pause className="h-3 w-3" strokeWidth={1.6} />
                          <span>Pause</span>
                        </button>
                      ) : voiceOutput.isPaused ? (
                        <button
                          type="button"
                          onClick={voiceOutput.resume}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-deep-walnut/40 bg-beige/40 px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-deep-walnut hover:border-deep-walnut"
                        >
                          <Play className="h-3 w-3" strokeWidth={1.6} />
                          <span>Resume</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => voiceOutput.speak(latestAssistantReply.content)}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                        >
                          <Play className="h-3 w-3" strokeWidth={1.6} />
                          <span>{voiceOutput.lastSpokenText ? 'Replay' : 'Listen'}</span>
                        </button>
                      )}

                      {(voiceOutput.isSpeaking || voiceOutput.isLoading) && (
                        <button
                          type="button"
                          onClick={voiceOutput.stop}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                        >
                          <Square className="h-2.5 w-2.5" strokeWidth={1.8} />
                          <span>Stop</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={voiceOutput.toggleMute}
                        aria-label={voiceOutput.isMuted ? 'Unmute consultant voice' : 'Mute consultant voice'}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
                      >
                        {voiceOutput.isMuted ? (
                          <VolumeX className="h-3 w-3 text-charcoal/60" strokeWidth={1.6} />
                        ) : (
                          <Volume2 className="h-3 w-3 text-deep-walnut" strokeWidth={1.6} />
                        )}
                        <span>{voiceOutput.isMuted ? 'Muted' : 'Voice On'}</span>
                      </button>

                      <span className="font-sans text-[10px] text-charcoal/55">
                        {voiceOutput.isLoading
                          ? 'Preparing voice...'
                          : voiceOutput.isSpeaking
                            ? voiceOutput.isPaused
                              ? 'Paused'
                              : 'Speaking...'
                            : ''}
                      </span>
                    </div>
                  )}
                </div>
              )
            )}

            <AIRecommendationStrip
              recommendations={recommendations}
              currentRoomId={currentRoomId}
            />
          </div>
        )}
      </div>

      {/* Voice + Natural Language Message Input (Steps 10 & 17) */}
      {onSendMessage && (
        <div className="border-t border-charcoal/10 bg-white/85 px-5 py-2.5 sm:px-7">
          <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
            {voiceInput && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    voiceInput.setLanguage(
                      voiceInput.language === VOICE_LANGUAGES.HINDI
                        ? VOICE_LANGUAGES.ENGLISH
                        : VOICE_LANGUAGES.HINDI,
                    )
                  }
                  aria-label={`Switch voice language (current ${voiceInput.language === VOICE_LANGUAGES.HINDI ? 'Hindi' : 'English'})`}
                  title="Switch speech language (EN / HI)"
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-cream px-2 font-sans text-[9.5px] font-semibold uppercase tracking-[0.12em] text-deep-walnut hover:border-deep-walnut"
                >
                  {voiceInput.language === VOICE_LANGUAGES.HINDI ? 'HI' : 'EN'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    voiceOutput?.stop?.()
                    if (voiceInput.isListening) {
                      voiceInput.stopListening()
                    } else {
                      voiceInput.startListening()
                    }
                  }}
                  aria-label={voiceInput.isListening ? 'Stop listening' : 'Start voice input'}
                  aria-pressed={voiceInput.isListening}
                  title={
                    voiceInput.isSupported
                      ? voiceInput.isListening
                        ? 'Stop microphone'
                        : 'Speak your message'
                      : 'Voice unavailable — use text input'
                  }
                  className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border transition-colors ${
                    voiceInput.isListening
                      ? 'border-deep-walnut bg-deep-walnut text-cream'
                      : 'border-charcoal/20 bg-cream text-deep-walnut hover:border-deep-walnut'
                  }`}
                >
                  {voiceInput.isListening ? (
                    <MicOff className="h-3.5 w-3.5" strokeWidth={1.6} />
                  ) : (
                    <Mic className="h-3.5 w-3.5" strokeWidth={1.6} />
                  )}
                </button>
              </>
            )}

            <input
              type="text"
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              maxLength={600}
              disabled={isSendingMessage}
              placeholder={
                voiceInput?.isListening
                  ? `Listening (${voiceInput.language === VOICE_LANGUAGES.HINDI ? 'Hindi' : 'English'})...`
                  : 'Type or tap mic — e.g. Mujhe beige sofa chahiye under 50k...'
              }
              aria-label="Ask the AUREVA Home Consultant"
              className="h-9 flex-1 bg-transparent font-sans text-[12.5px] text-charcoal placeholder:text-charcoal/45 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!draftMessage.trim() || isSendingMessage}
              aria-label="Send message"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center bg-deep-walnut text-cream transition-colors hover:bg-charcoal disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSendingMessage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.7} />
              ) : (
                <Send className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
            </button>
          </form>

          {/* Voice Status / Interim Transcript / Permission Guidance */}
          {(voiceInput?.isListening ||
            voiceInput?.interimTranscript ||
            voiceInput?.error ||
            voiceOutput?.error) && (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-sans text-[10.5px]">
              {voiceInput?.isListening && (
                <span className="inline-flex items-center gap-1.5 font-medium text-deep-walnut">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-deep-walnut" />
                  <span>
                    {voiceInput.interimTranscript
                      ? `"${voiceInput.interimTranscript}"`
                      : 'Listening — speak clearly, then edit or send.'}
                  </span>
                </span>
              )}
              {(voiceInput?.error || voiceOutput?.error) && (
                <span role="alert" className="text-deep-walnut">
                  {voiceInput?.error || voiceOutput?.error}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-charcoal/10 bg-cream px-5 py-3.5 sm:px-7">
        {isSummary ? (
          <>
            <button
              type="button"
              onClick={onEditPreferences}
              className="inline-flex h-10 cursor-pointer items-center gap-2 border border-charcoal/22 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-deep-walnut hover:bg-beige/45"
            >
              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Edit My Preferences</span>
            </button>

            <button
              type="button"
              onClick={onContinueTour}
              className="inline-flex h-10 cursor-pointer items-center gap-2 bg-charcoal px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <span>Continue Home Tour</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-white px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal"
                >
                  <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
                  <span>Back</span>
                </button>
              )}

              <button
                type="button"
                onClick={onSkip}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/62 transition-colors hover:text-deep-walnut"
              >
                <SkipForward className="h-3 w-3" strokeWidth={1.5} />
                <span>Skip Question</span>
              </button>
            </div>

            <button
              type="button"
              disabled={!canContinue}
              onClick={onNext}
              className="inline-flex h-10 cursor-pointer items-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>
                {stepIndex >= totalSteps - 1 ? 'Review Summary' : 'Continue'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
    </motion.section>
  )
}
