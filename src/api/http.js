import axios from 'axios'

import { useNetworkActivityStore } from '@/stores/networkActivity.js'
import { tokenStorage } from '@/services/tokenStorage.js'

const DEFAULT_BASE_URL = 'http://127.0.0.1:3000/api/v1'

/**
 * Общий HTTP-клиент для API.
 * Токен подставляется из localStorage (см. {@link tokenStorage}).
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  validateStatus: (status) => status >= 200 && status < 300,
})

http.interceptors.request.use((config) => {
  const token = tokenStorage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  markRequestStarted(config)
  return config
})

http.interceptors.response.use(
  (response) => {
    markRequestFinished(response.config)
    return response
  },
  (error) => {
    markRequestFinished(error?.config)
    return Promise.reject(error)
  },
)

function markRequestStarted(config) {
  if (!config) return
  if (config.__networkActivityTracked) return
  config.__networkActivityTracked = true

  try {
    useNetworkActivityStore().begin()
  } catch {
    // Store может быть недоступен до инициализации pinia.
  }
}

function markRequestFinished(config) {
  if (!config || !config.__networkActivityTracked) return
  config.__networkActivityTracked = false

  try {
    useNetworkActivityStore().end()
  } catch {
    // Store может быть недоступен до инициализации pinia.
  }
}
