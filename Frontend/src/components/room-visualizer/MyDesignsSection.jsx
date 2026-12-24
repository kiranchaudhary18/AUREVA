import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, FolderOpen, Image, Plus, Trash2 } from 'lucide-react'
import { ROOM_TYPES } from '../../data/roomVisualizerData'
import { extractApiError } from '../../services/api'
import {
  deleteVisualizationDraft,
  fetchMyVisualizations,
} from '../../services/visualizerService'
import { toCloudinaryThumbnailUrl } from '../../utils/roomImageUtils'
import { InlineLoader } from '../common/InlineLoader'
import { SaveDesignModal } from './SaveDesignModal'

const STATUS_LABELS = {
  draft: 'Draft',
  ready: 'Ready',
  queued: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

export function MyDesignsSection({
  activeVisualizationId = null,
  refreshToken = 0,
  onOpenDesign,
  onCreateNew,
  onDeletedDesign,
  onNotify,
}) {
  const [designs, setDesigns] = useState([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalDesigns: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)

  const loadDesigns = useCallback(async (targetPage = page, signal) => {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetchMyVisualizations(
        { page: targetPage, limit: 6, sort: 'updated' },
        signal ? { signal } : undefined,
      )
      const list = res?.data?.visualizations || []
      const pag = res?.data?.pagination || {}
      setDesigns(list)
      setPagination({
        currentPage: pag.currentPage || targetPage,
        totalPages: Math.max(1, pag.totalPages || 1),
        totalDesigns: pag.totalDesigns ?? list.length,
      })
    } catch (err) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return
      setError(extractApiError(err, 'Unable to load your saved room designs.'))
    } finally {
      setIsLoading(false)
    }
  }, [page])

  useEffect(() => {
    const controller = new AbortController()
    loadDesigns(page, controller.signal)
    return () => controller.abort()
  }, [page, refreshToken, loadDesigns])

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    const target = pendingDelete
    try {
      await deleteVisualizationDraft(target.id)
      onNotify?.(`Deleted "${target.title}"`)
      onDeletedDesign?.(target.id)
      const nextPage = designs.length <= 1 && page > 1 ? page - 1 : page
      if (nextPage !== page) {
        setPage(nextPage)
      } else {
        await loadDesigns(page)
      }
    } catch (err) {
      onNotify?.(extractApiError(err, 'Unable to delete this design.'))
    }
  }

  return (
    <section
      id="my-room-designs"
      className="border-t border-charcoal/12 bg-beige/22 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Visualization History
            </p>
            <h2 className="mt-1.5 font-serif text-[2.1rem] font-normal text-charcoal sm:text-[2.6rem]">
              My Saved Designs
            </h2>
            <p className="mt-1.5 font-sans text-[14px] text-charcoal/70">
              Reopen, update, or remove your saved room drafts anytime.
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex w-fit cursor-pointer items-center gap-2 bg-charcoal px-6 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>New Room Design</span>
          </button>
        </div>

        {isLoading ? (
          <div className="py-14">
            <InlineLoader label="Loading your saved designs..." />
          </div>
        ) : error ? (
          <div className="mt-8 border border-deep-walnut/40 bg-cream p-8 text-center">
            <p className="font-sans text-[14px] text-deep-walnut">{error}</p>
            <button
              type="button"
              onClick={() => loadDesigns(page)}
              className="mt-5 cursor-pointer border border-charcoal/25 px-6 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal hover:border-charcoal"
            >
              Retry
            </button>
          </div>
        ) : designs.length === 0 ? (
          <div className="mt-8 border border-charcoal/12 bg-cream px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-walnut/40 bg-beige/35 text-deep-walnut">
              <FolderOpen className="h-6 w-6" strokeWidth={1.3} />
            </div>
            <h3 className="mt-5 font-serif text-2xl font-normal text-charcoal">
              No saved designs yet.
            </h3>
            <p className="mx-auto mt-2 max-w-md font-sans text-[13.5px] text-charcoal/68">
              Upload a room photo in the studio above and save your selections
              to build your personal design library.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {designs.map((design) => {
                const roomLabel =
                  ROOM_TYPES.find((r) => r.id === design.roomType)?.label ||
                  design.roomType
                const isActive = design.id === activeVisualizationId
                return (
                  <article
                    key={design.id}
                    className={`flex h-full flex-col border bg-cream transition-colors ${
                      isActive
                        ? 'border-deep-walnut'
                        : 'border-charcoal/12 hover:border-walnut'
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige/40">
                      {design.originalImage?.url ? (
                        <img
                          src={toCloudinaryThumbnailUrl(design.originalImage.url, 640)}
                          alt={design.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-charcoal/45">
                          <Image className="h-6 w-6" strokeWidth={1.2} />
                          <span className="font-sans text-[11px] uppercase tracking-[0.16em]">
                            No Photo Yet
                          </span>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 bg-charcoal/82 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-cream">
                        {STATUS_LABELS[design.status] || design.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
                        {roomLabel}
                      </p>
                      <h3 className="mt-1 truncate font-serif text-[1.4rem] font-normal text-charcoal">
                        {design.title}
                      </h3>
                      <p className="mt-1 font-sans text-[12px] text-charcoal/65">
                        {design.selectedFurniture?.length || 0} piece(s) &bull;{' '}
                        {design.placementAreas?.length || 0} area(s)
                      </p>
                      <p className="mt-1 font-sans text-[11px] text-charcoal/50">
                        Created {formatDate(design.createdAt)}
                        {design.updatedAt ? ` · Updated ${formatDate(design.updatedAt)}` : ''}
                      </p>

                      <div className="mt-auto flex items-center gap-2 pt-5">
                        <button
                          type="button"
                          onClick={() => onOpenDesign?.(design.id)}
                          className="flex-1 cursor-pointer bg-charcoal px-4 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
                        >
                          {isActive ? 'Currently Open' : 'Open & Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(design)}
                          aria-label={`Delete ${design.title}`}
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-charcoal/20 bg-white text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/40"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between border-t border-charcoal/12 pt-5">
                <p className="font-sans text-[12px] text-charcoal/65">
                  Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalDesigns} designs)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-cream px-3 font-sans text-[11px] uppercase tracking-[0.14em] text-charcoal disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-cream px-3 font-sans text-[11px] uppercase tracking-[0.14em] text-charcoal disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <SaveDesignModal
        isOpen={Boolean(pendingDelete)}
        mode="delete"
        targetLabel={pendingDelete ? `"${pendingDelete.title}"` : 'this design'}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  )
}
