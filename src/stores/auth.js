import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import * as authService from '@/services/authService.js'
import { tokenStorage } from '@/services/tokenStorage.js'

function invalidateAssignableUsersCache() {
  void import('@/stores/assignableUsers.js').then((m) => {
    m.useAssignableUsersStore().invalidate()
  })
}

/**
 * @typedef {import('@/types/auth.js').AuthUser} AuthUser
 * @typedef {import('@/types/auth.js').LoginPayload} LoginPayload
 */

export const useAuthStore = defineStore('auth', () => {
  /** @type {import('vue').Ref<string | null>} */
  const token = ref(null)
  /** @type {import('vue').Ref<AuthUser | null>} */
  const user = ref(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  function hydrateFromStorage() {
    token.value = tokenStorage.getToken()
    user.value = tokenStorage.getUser()
  }

  /**
   * @param {LoginPayload} payload
   */
  async function login(payload) {
    const data = await authService.login(payload)
    token.value = data.token
    user.value = data.user
    tokenStorage.setToken(data.token)
    tokenStorage.setUser(data.user)
    invalidateAssignableUsersCache()
  }

  async function logout() {
    await authService.logout()
    token.value = null
    user.value = null
    tokenStorage.clear()
    invalidateAssignableUsersCache()
  }

  return {
    token,
    user,
    isAuthenticated,
    hydrateFromStorage,
    login,
    logout,
  }
})
