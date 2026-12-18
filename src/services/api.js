const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://pharmcare-backend.onrender.com').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const buildUrl = (path, query) => {
  const url = new URL(`${API_BASE_URL}${path}`)
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  })
  return url.toString()
}

export async function apiRequest(path, { method = 'GET', query, body, token, signal } = {}) {
  const controller = signal ? null : new AbortController()
  const timeout = controller ? setTimeout(() => controller.abort(), 25000) : null

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal || controller.signal,
    })

    const payload = await response.json().catch(() => null)
    if (!response.ok || payload?.success === false) {
      throw new ApiError(
        payload?.message || `Request failed with status ${response.status}`,
        response.status,
        payload?.errors || payload?.data || null,
      )
    }
    return payload?.data ?? payload
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The request timed out. Please try again.', 408)
    throw new ApiError('Unable to reach PharmCare. Check your connection and try again.', 0)
  } finally {
    if (timeout) clearTimeout(timeout)
  }
}

export const authApi = {
  register: (body) => apiRequest('/api/auth/register', { method: 'POST', body }),
  login: (body) => apiRequest('/api/auth/login', { method: 'POST', body }),
  verifyEmail: (token) => apiRequest('/api/auth/verify-email', { query: { token } }),
  resendVerification: (email) => apiRequest('/api/auth/resend-verification', { method: 'POST', body: { email } }),
  forgotPassword: (email) => apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (token, password) => apiRequest('/api/auth/reset-password', { method: 'POST', body: { token, password } }),
}

export const userApi = {
  me: (token) => apiRequest('/api/users/me', { token }),
  updateMe: (token, body) => apiRequest('/api/users/me', { method: 'PATCH', token, body }),
  list: (token, query) => apiRequest('/api/users', { token, query }),
  setStatus: (token, id, isActive) => apiRequest(`/api/users/${id}/status`, { method: 'PATCH', token, body: { isActive } }),
}

export const productApi = {
  list: (query) => apiRequest('/api/products', { query }),
  get: (id) => apiRequest(`/api/products/${id}`),
}

export const discoveryApi = {
  medicines: (query) => apiRequest('/api/discovery/medicines', { query }),
  compare: (productId, query) => apiRequest(`/api/discovery/medicines/${productId}/pharmacies`, { query }),
  pharmacies: (query) => apiRequest('/api/discovery/pharmacies', { query }),
  pharmacy: (id) => apiRequest(`/api/discovery/pharmacies/${id}`),
}

export const pharmacyApi = {
  me: (token) => apiRequest('/api/pharmacies/me', { token }),
  register: (token, body) => apiRequest('/api/pharmacies/register', { method: 'POST', token, body }),
  updateMe: (token, body) => apiRequest('/api/pharmacies/me', { method: 'PATCH', token, body }),
  list: (token, query) => apiRequest('/api/pharmacies', { token, query }),
  pending: (token) => apiRequest('/api/pharmacies/pending', { token }),
  decide: (token, id, action, reason) => apiRequest(`/api/pharmacies/${id}/${action}`, {
    method: 'PATCH', token, body: reason ? { reason } : undefined,
  }),
}

export const inventoryApi = {
  list: (token, query) => apiRequest('/api/inventory/mine', { token, query }),
  create: (token, body) => apiRequest('/api/inventory', { method: 'POST', token, body }),
  update: (token, id, body) => apiRequest(`/api/inventory/${id}`, { method: 'PATCH', token, body }),
  batches: (token, id) => apiRequest(`/api/inventory/${id}/batches`, { token }),
  addBatch: (token, id, body) => apiRequest(`/api/inventory/${id}/batches`, { method: 'POST', token, body }),
  updateBatch: (token, id, batchId, body) => apiRequest(`/api/inventory/${id}/batches/${batchId}`, { method: 'PATCH', token, body }),
}

export const intelligenceApi = {
  verifyDrug: (nrn, productName) => apiRequest('/api/intelligence/verify-drug', {
    method: 'POST',
    body: { nrn, productName },
  }),
  marketInsights: () => apiRequest('/api/intelligence/market-insights'),
}

export { API_BASE_URL }
