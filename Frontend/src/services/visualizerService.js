import api from './api'

export async function createVisualizationDraft(payload) {
  const { data } = await api.post('/visualizations', payload)
  return data
}

export async function fetchMyVisualizations(params = {}, config) {
  const { data } = await api.get('/visualizations', { params, ...config })
  return data
}

export async function fetchVisualizationById(id, config) {
  const { data } = await api.get(`/visualizations/${encodeURIComponent(id)}`, config)
  return data
}

export async function updateVisualizationDraft(id, payload) {
  const { data } = await api.patch(`/visualizations/${encodeURIComponent(id)}`, payload)
  return data
}

export async function uploadRoomImageFile(id, file, { onUploadProgress } = {}) {
  const formData = new FormData()
  formData.append('image', file)
  const { data } = await api.post(
    `/visualizations/${encodeURIComponent(id)}/upload-room-image`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
      onUploadProgress: (progressEvent) => {
        if (!onUploadProgress || !progressEvent.total) return
        const pct = Math.min(
          100,
          Math.round((progressEvent.loaded / progressEvent.total) * 100),
        )
        onUploadProgress(pct)
      },
    },
  )
  return data
}

export async function removeRoomImageRequest(id) {
  const { data } = await api.delete(
    `/visualizations/${encodeURIComponent(id)}/room-image`,
  )
  return data
}

export async function savePlacementsRequest(id, placementAreas) {
  const { data } = await api.patch(
    `/visualizations/${encodeURIComponent(id)}/placements`,
    { placementAreas },
  )
  return data
}

export async function saveFurnitureRequest(id, selectedFurniture) {
  const { data } = await api.patch(
    `/visualizations/${encodeURIComponent(id)}/furniture`,
    { selectedFurniture },
  )
  return data
}

export async function deleteVisualizationDraft(id) {
  const { data } = await api.delete(`/visualizations/${encodeURIComponent(id)}`)
  return data
}

export async function requestGuestPreview(formData) {
  const { data } = await api.post('/visualizations/guest-preview', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 150000,
  })
  return data
}

export async function requestVisualizationGeneration(id) {
  const { data } = await api.post(
    `/visualizations/${encodeURIComponent(id)}/generate`,
    {},
    { timeout: 150000 }, // Matches backend AI_REQUEST_TIMEOUT_MS (120s) + download/upload overhead
  )
  return data
}

export async function toggleVersionFavouriteRequest(id, versionId, isFavourite) {
  const { data } = await api.patch(
    `/visualizations/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}/favourite`,
    { isFavourite },
  )
  return data
}

export async function deleteVersionRequest(id, versionId) {
  const { data } = await api.delete(
    `/visualizations/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}`,
  )
  return data
}
