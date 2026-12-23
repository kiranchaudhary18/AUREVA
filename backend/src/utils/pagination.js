export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 12
export const MAX_LIMIT = 50

export function parsePagination({ page, limit } = {}) {
  const safePage = Number.isInteger(page) && page >= 1 ? page : DEFAULT_PAGE
  const safeLimit =
    Number.isInteger(limit) && limit >= 1
      ? Math.min(limit, MAX_LIMIT)
      : DEFAULT_LIMIT
  const skip = (safePage - 1) * safeLimit
  return { page: safePage, limit: safeLimit, skip }
}

export function buildPaginationMeta({ page, limit, total }) {
  const totalProducts = Math.max(0, Number(total) || 0)
  const totalPages = totalProducts === 0 ? 0 : Math.ceil(totalProducts / limit)

  return {
    currentPage: page,
    limit,
    totalProducts,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  }
}
