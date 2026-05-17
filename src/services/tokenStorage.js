import { STORAGE_KEYS } from '@/constants/storageKeys.js'

/**
 * @typedef {import('@/types/auth.js').AuthUser} AuthUser
 */

export const tokenStorage = {
  getToken() {
    return localStorage.getItem(STORAGE_KEYS.authToken)
  },

  /** @param {string | null} token */
  setToken(token) {
    if (token == null || token === '') {
      localStorage.removeItem(STORAGE_KEYS.authToken)
      return
    }
    localStorage.setItem(STORAGE_KEYS.authToken, token)
  },

  /** @returns {AuthUser | null} */
  getUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.authUser)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },

  /** @param {AuthUser | null} user */
  setUser(user) {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.authUser)
      return
    }
    localStorage.setItem(STORAGE_KEYS.authUser, JSON.stringify(user))
  },

  clear() {
    localStorage.removeItem(STORAGE_KEYS.authToken)
    localStorage.removeItem(STORAGE_KEYS.authUser)
  },
}
