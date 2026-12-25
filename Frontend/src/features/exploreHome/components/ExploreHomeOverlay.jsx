import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  Bookmark,
  Compass,
  Gauge,
  LayoutGrid,
  MessageSquare,
  Move3d,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useStore } from '../../../hooks/useStore'
import { ANIMATION_DURATIONS, EDITORIAL_EASE } from '../constants/animationConfig'
import {
  buildBulkAddPayload,
  buildDreamHomeSummary,
} from '../constants/dreamHomeConfig'
import { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } from '../constants/roomCameraConfig'
import { findAssetForProductSlug } from '../constants/roomProductMapping'
import { useDreamHomeCollection } from '../context/DreamHomeCollectionContext'
import { useFinalHomeTour } from '../hooks/useFinalHomeTour'
import { DreamHomeCollectionPanel } from './DreamHomeCollectionPanel'
import { ExploreHomeRoomNav } from './ExploreHomeRoomNav'
import { FurnitureProductPanel } from './FurnitureProductPanel'
import { ConsultationPanel } from './dialogue/ConsultationPanel'
import { FamilyWelcomePanel } from './dialogue/FamilyWelcomePanel'
import { RoomProductDiscoveryPanel } from './discovery/RoomProductDiscoveryPanel'
import { FinalCompletionScreen } from './finalTour/FinalCompletionScreen'
import { FinalConsultationSummaryModal } from './finalTour/FinalConsultationSummaryModal'
import { FinalTourDock } from './finalTour/FinalTourDock'
import { PlacementToolbar } from './placement/PlacementToolbar'
import { RoomTourPanel } from './tour/RoomTourPanel'

/**
 * Minimal non-blocking HUD floating above the 3D scene with live cart badge,
 * toast notifications, slide-in product details panel, and room navigation dock.
 */
export function ExploreHomeOverlay({
  navigationMode = 'overview',
  selectedRoomId = null,
  selectedFurnitureAsset = null,
  activeCustomization = null,
  isComparingOriginal = false,
  onToggleCompareOriginal,
  canUndoCustomization = false,
  onUndoCustomization,
  hasUnappliedChanges = false,
  onApplyCustomization,
  onCancelCustomization,
  onOpenComparison,
  onCustomizeFurniture,
  onResetCustomization,
  isCollectionOpen = false,
  qualityPreset = null,
  onCycleQuality,
  soundEnabled = false,
  soundVolume = 0.55,
  onSoundVolumeChange,
  onToggleSound,
  voiceInput = null,
  voiceOutput = null,
  onToggleCollection,
  onCloseCollection,
  onClearFurnitureSelection,
  onSelectRoom,
  onGoOverview,
  onPrevRoom,
  onNextRoom,
  onResetCamera,
  onBackToExperiences,
  showArrivalWelcome = false,
  selectedRefreshment = null,
  showFamily = true,
  onSelectRefreshment,
  onToggleFamily,
  onDismissArrivalWelcome,
  onReturnToExterior,
  conversation = null,
  tour = null,
  selectedHomeType = null,
  exploredRooms = [],
  isCatalogOpen = false,
  onToggleCatalog,
  onCloseCatalog,
  onVisualizeInRoom,
  arrangement = null,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { cartCount, toastMessage, dismissToast, bulkAddToCart, showToast } = useStore()
  const {
    items: dreamHomeItems,
    liveProducts: dreamHomeLiveProducts,
    totalQuantity: dreamHomeCount,
    refreshLiveProducts,
  } = useDreamHomeCollection()
  const [isSummaryAddingAll, setIsSummaryAddingAll] = useState(false)

  const dreamHomeSummary = useMemo(
    () =>
      buildDreamHomeSummary(
        dreamHomeItems,
        dreamHomeLiveProducts,
        ROOM_CAMERA_CONFIG,
        ROOM_NAV_ORDER,
      ),
    [dreamHomeItems, dreamHomeLiveProducts],
  )

  const finalTour = useFinalHomeTour({
    selectedHomeType,
    exploredRooms,
    preferences: conversation?.preferences || {},
    items: dreamHomeItems,
    summary: dreamHomeSummary,
    liveProducts: dreamHomeLiveProducts,
    onNavigateSceneRoom: (rid) => {
      onClearFurnitureSelection?.()
      onSelectRoom?.(rid)
    },
  })

  const handleEditRoomFurnitureFromFinal = (entry) => {
    const asset = findAssetForProductSlug(entry?.productSlug)
    finalTour.exitFinalTour()
    if (asset && onVisualizeInRoom) {
      onVisualizeInRoom(asset)
      return
    }
    if (entry?.roomId) onSelectRoom?.(entry.roomId)
  }

  const handleSummaryAddAllToCart = async () => {
    if (dreamHomeItems.length === 0 || isSummaryAddingAll) return
    setIsSummaryAddingAll(true)
    try {
      const { products: fresh = {} } =
        (await refreshLiveProducts(dreamHomeItems.map((i) => i.productSlug || i.productId))) || {}
      const merged = { ...dreamHomeLiveProducts, ...fresh }
      const { payload } = buildBulkAddPayload(dreamHomeItems, merged)
      const res = await bulkAddToCart(payload, merged)
      if (res?.ok) {
        const addedLen = res.addedItems?.length || 0
        const issueLen = (res.unavailableItems?.length || 0) + (res.validationErrors?.length || 0)
        showToast(
          issueLen > 0
            ? `Added ${addedLen} item(s); ${issueLen} need attention in My Dream Home.`
            : `Added ${addedLen} item(s) to your AUREVA cart.`,
        )
        if (issueLen > 0) {
          finalTour.setIsSummaryOpen(false)
          onToggleCollection?.()
        }
      } else {
        showToast(res?.error || 'Could not add items to cart right now.')
      }
    } finally {
      setIsSummaryAddingAll(false)
    }
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: ANIMATION_DURATIONS.overlayDelay * 0.6, ease: EDITORIAL_EASE }}
          className="pointer-events-auto border border-charcoal/12 bg-cream/88 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-3.5"
        >
          <p className="font-serif text-[1.05rem] tracking-[0.26em] text-charcoal sm:text-[1.2rem]">
            AUREVA
          </p>
          <h1 className="mt-0.5 font-serif text-[1.2rem] font-normal leading-tight text-charcoal sm:text-[1.5rem]">
            Explore Your Dream Home
          </h1>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: EDITORIAL_EASE }}
          className="pointer-events-auto flex items-center gap-2"
        >
          {/* Optional adaptive quality toggle (High / Balanced / Performance) */}
          {onCycleQuality && qualityPreset && (
            <button
              type="button"
              onClick={onCycleQuality}
              aria-label={`Graphics quality: ${qualityPreset.label}. Click to switch.`}
              title={`Quality: ${qualityPreset.label}`}
              className="hidden h-10 cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-cream/88 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/85 backdrop-blur-sm transition-colors hover:border-charcoal hover:bg-cream sm:inline-flex"
            >
              <Gauge className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
              <span>{qualityPreset.shortLabel}</span>
            </button>
          )}

          {/* Optional subtle UI sound toggle + volume control (OFF by default) */}
          {onToggleSound && (
            <div className="flex items-center gap-1 border border-charcoal/18 bg-cream/88 px-1.5 backdrop-blur-sm">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable subtle sound effects'}
                aria-pressed={soundEnabled}
                title={soundEnabled ? 'Sound on' : 'Sound off'}
                className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-charcoal transition-colors hover:text-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-deep-walnut" strokeWidth={1.5} />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 opacity-70" strokeWidth={1.5} />
                )}
              </button>
              {soundEnabled && onSoundVolumeChange && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={soundVolume}
                  onChange={(e) => onSoundVolumeChange(Number(e.target.value))}
                  aria-label="Master sound effects volume"
                  className="hidden h-1 w-14 cursor-pointer accent-deep-walnut md:block"
                />
              )}
            </div>
          )}

          {/* Compact Room Product Discovery Trigger */}
          {onToggleCatalog && (
            <button
              type="button"
              onClick={onToggleCatalog}
              aria-pressed={isCatalogOpen}
              aria-label="Browse room furniture catalog"
              title="Room Picks"
              className={`inline-flex h-10 cursor-pointer items-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                isCatalogOpen
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : 'border-charcoal/18 bg-cream/88 text-charcoal hover:border-deep-walnut hover:bg-cream'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
              <span className="hidden xl:inline">Shop Room</span>
            </button>
          )}

          {/* Compact Guided Room Tour Trigger */}
          {tour && (
            <button
              type="button"
              onClick={tour.isActive ? tour.collapseTour : tour.startTour}
              aria-pressed={tour.isActive}
              aria-label="Open guided room tour"
              title="Guided Room Tour"
              className={`inline-flex h-10 cursor-pointer items-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                tour.isActive
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : 'border-charcoal/18 bg-cream/88 text-charcoal hover:border-deep-walnut hover:bg-cream'
              }`}
            >
              <Compass className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden xl:inline">Tour</span>
            </button>
          )}

          {/* Compact Preferences / Consultation Trigger */}
          {conversation && (
            <button
              type="button"
              onClick={
                conversation.isOpen
                  ? conversation.closeConversation
                  : conversation.openConversation
              }
              aria-pressed={conversation.isOpen}
              aria-label="Open design consultation preferences"
              title="Design Consultation"
              className={`inline-flex h-10 cursor-pointer items-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                conversation.isOpen
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : 'border-charcoal/18 bg-cream/88 text-charcoal hover:border-deep-walnut hover:bg-cream'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden xl:inline">
                {conversation.hasAnySavedPreferences ? 'Preferences' : 'Consult'}
              </span>
            </button>
          )}

          {/* Compact Floating My Dream Home Collection Trigger */}
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={onToggleCollection}
            aria-expanded={isCollectionOpen}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] backdrop-blur-sm transition-colors sm:px-3.5 ${
              isCollectionOpen
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-walnut/45 bg-cream/92 text-deep-walnut hover:border-deep-walnut hover:bg-beige/60'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden md:inline">My Dream Home</span>
            <motion.span
              key={dreamHomeCount}
              initial={prefersReducedMotion ? false : { scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.25 }}
            >
              &middot; {dreamHomeCount}
            </motion.span>
          </motion.button>

          {/* Live Shopping Bag shortcut (uses existing StoreProvider cartCount) */}
          <Link
            to="/cart"
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative inline-flex h-10 items-center justify-center gap-1.5 border border-charcoal/18 bg-cream/90 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal backdrop-blur-sm transition-colors hover:border-charcoal hover:bg-cream"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="min-w-[14px] text-center">{cartCount}</span>
          </Link>

          {onResetCamera && (
            <button
              type="button"
              onClick={onResetCamera}
              aria-label="Reset camera view"
              title="Reset view"
              className="inline-flex h-10 cursor-pointer items-center gap-2 border border-charcoal/18 bg-cream/88 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal backdrop-blur-sm transition-colors hover:border-charcoal hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut sm:px-3.5"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {onBackToExperiences && (
            <button
              type="button"
              onClick={onBackToExperiences}
              aria-label="Back to experience selection"
              title="Experiences"
              className="inline-flex h-10 cursor-pointer items-center gap-2 border border-charcoal/18 bg-cream/88 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal backdrop-blur-sm transition-colors hover:border-charcoal hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut sm:px-3.5"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
              <span className="hidden lg:inline">Experiences</span>
            </button>
          )}

          <Link
            to="/"
            className="group inline-flex h-10 items-center gap-2 bg-charcoal px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut sm:px-5"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span className="hidden sm:inline">Back to Home</span>
          </Link>
        </motion.div>
      </div>

      {/* Active Side Drawer: Dream Home Collection OR Room Catalog OR Selected Product Details */}
      <div className="my-2 flex min-h-0 flex-1 items-end justify-center sm:items-center sm:justify-end">
        {isCollectionOpen ? (
          <DreamHomeCollectionPanel
            isOpen={isCollectionOpen}
            selectedHomeType={selectedHomeType}
            exploredRooms={exploredRooms}
            onClose={onCloseCollection}
            onNavigateToRoom={onSelectRoom}
            onEditInRoom={onVisualizeInRoom}
            onStartFinalTour={() => {
              onCloseCatalog?.()
              finalTour.startFinalTour()
            }}
          />
        ) : isCatalogOpen ? (
          <RoomProductDiscoveryPanel
            isOpen={isCatalogOpen}
            roomId={
              selectedRoomId ||
              tour?.activeStop?.sceneRoomId ||
              'living-room'
            }
            preferences={conversation?.preferences || {}}
            onVisualizeInRoom={onVisualizeInRoom}
            onClose={onCloseCatalog}
          />
        ) : (
          <FurnitureProductPanel
            asset={selectedFurnitureAsset}
            activeCustomization={activeCustomization}
            isComparingOriginal={isComparingOriginal}
            onToggleCompareOriginal={onToggleCompareOriginal}
            canUndoCustomization={canUndoCustomization}
            onUndoCustomization={onUndoCustomization}
            hasUnappliedChanges={hasUnappliedChanges}
            onApplyCustomization={onApplyCustomization}
            onCancelCustomization={onCancelCustomization}
            onOpenComparison={onOpenComparison}
            onCustomizeFurniture={onCustomizeFurniture}
            onResetCustomization={onResetCustomization}
            onOpenArrange={
              arrangement ? () => arrangement.setIsArrangeMode(true) : undefined
            }
            onClose={onClearFurnitureSelection}
          />
        )}
      </div>

      {/* Bottom Room Navigation Dock / Final Tour / Placement / Tour / Consultation / Family Hospitality Card */}
      <div className="flex flex-col items-center gap-2.5">
        {finalTour.isActive && !isCollectionOpen && !isCatalogOpen && !selectedFurnitureAsset ? (
          <FinalTourDock
            finalTour={finalTour}
            liveProducts={dreamHomeLiveProducts}
            onEditRoomFurniture={handleEditRoomFurnitureFromFinal}
            onOpenCollection={onToggleCollection}
          />
        ) : arrangement?.isArrangeMode && selectedFurnitureAsset ? (
          <PlacementToolbar
            asset={selectedFurnitureAsset}
            arrangement={arrangement}
            selectedVariantLabel={activeCustomization?.selectedColor || ''}
            onClose={() => arrangement.setIsArrangeMode(false)}
          />
        ) : tour?.isActive && !isCollectionOpen && !isCatalogOpen && !selectedFurnitureAsset && !conversation?.isOpen ? (
          <RoomTourPanel tour={tour} />
        ) : conversation?.isOpen && !isCollectionOpen && !isCatalogOpen && !selectedFurnitureAsset ? (
          <ConsultationPanel
            isOpen={conversation.isOpen}
            preferences={conversation.preferences}
            currentStep={conversation.currentStep}
            totalSteps={conversation.totalSteps}
            summaryItems={conversation.summaryItems}
            messages={conversation.messages}
            recommendations={conversation.recommendations}
            isSendingMessage={conversation.isSendingMessage}
            chatError={conversation.chatError}
            currentRoomId={selectedRoomId}
            onSendMessage={(text) =>
              conversation.sendNaturalMessage(text, {
                homeType: selectedHomeType || '',
                currentRoom: selectedRoomId,
              })
            }
            onSelectOption={conversation.selectOption}
            onNext={conversation.goNext}
            onBack={conversation.goBack}
            onSkip={conversation.skipQuestion}
            onEditPreferences={conversation.editPreferences}
            onContinueTour={() => {
              conversation.completeAndContinueTour()
              tour?.startTour?.()
            }}
            onRestart={conversation.restartConversation}
            onClose={conversation.closeConversation}
            voiceInput={voiceInput}
            voiceOutput={voiceOutput}
          />
        ) : showArrivalWelcome && !isCollectionOpen && !selectedFurnitureAsset ? (
          <FamilyWelcomePanel
            selectedRefreshment={selectedRefreshment}
            showFamily={showFamily}
            onSelectRefreshment={onSelectRefreshment}
            onToggleFamily={onToggleFamily}
            onStartConsultation={
              conversation
                ? () => {
                    onDismissArrivalWelcome?.()
                    conversation.openConversation()
                  }
                : undefined
            }
            onContinueExploring={onDismissArrivalWelcome}
            onReturnToExterior={onReturnToExterior}
          />
        ) : (
          <>
            <ExploreHomeRoomNav
              navigationMode={navigationMode}
              selectedRoomId={selectedRoomId}
              onSelectRoom={onSelectRoom}
              onGoOverview={onGoOverview}
              onPrevRoom={onPrevRoom}
              onNextRoom={onNextRoom}
            />

            <div className="hidden items-center gap-2 border border-charcoal/10 bg-cream/78 px-3.5 py-1.5 backdrop-blur-sm sm:inline-flex">
              <Move3d className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
              <p className="font-sans text-[10.5px] font-medium tracking-[0.05em] text-charcoal/76">
                {selectedRoomId
                  ? 'Click any piece to view details & shop. Drag to look around.'
                  : 'Click any room or label to step inside. Click furniture to shop.'}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Step 16 Modals: Personalized Consultation Summary & Completion Screen */}
      <FinalConsultationSummaryModal
        finalTour={finalTour}
        selectedHomeType={selectedHomeType}
        exploredRooms={exploredRooms}
        preferences={conversation?.preferences || {}}
        summary={dreamHomeSummary}
        liveProducts={dreamHomeLiveProducts}
        isAddingAll={isSummaryAddingAll}
        onEditDreamHome={() => {
          const firstRoom = dreamHomeSummary.groups[0]?.roomId || 'living-room'
          finalTour.exitFinalTour()
          onSelectRoom?.(firstRoom)
        }}
        onOpenCollection={() => {
          finalTour.setIsSummaryOpen(false)
          if (!isCollectionOpen) onToggleCollection?.()
        }}
        onAddAllToCart={handleSummaryAddAllToCart}
      />

      <FinalCompletionScreen
        finalTour={finalTour}
        onOpenCollection={() => {
          if (!isCollectionOpen) onToggleCollection?.()
        }}
        onExploreAgain={() => {
          finalTour.startFinalTour()
        }}
      />

      {/* Toast Notification (reusing StoreProvider toast state on standalone 3D route) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="explore-toast"
            role="status"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto fixed left-1/2 top-5 z-50 flex -translate-x-1/2 items-center gap-3 border border-deep-walnut/45 bg-charcoal px-5 py-3 text-cream shadow-lg"
          >
            <span className="font-sans text-[12px] tracking-[0.04em]">
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="cursor-pointer text-cream/70 hover:text-cream"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
