import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { ApiError } from '@/api/apiError.js'
import * as notificationsService from '@/services/notificationsService.js'

export const useNotificationsStore = defineStore('notifications', () => {
  const unreadCount = ref(0)
  const loadingCount = ref(false)
  /** @type {import('vue').Ref<number | null>} */
  const pollTimerId = ref(null)

  const hasUnread = computed(() => unreadCount.value > 0)

  /**
   * Синхронизирует счётчик непрочитанных с сервером.
   *
   * @returns {Promise<boolean>}
   */
  async function syncUnreadCount() {
    if (loadingCount.value) return false
    loadingCount.value = true
    try {
      unreadCount.value = await notificationsService.getUnreadNotificationsCount()
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось обновить счётчик уведомлений', 'UNKNOWN')
      // Для счётчика ошибки не показываем тостами; бизнес-экраны сами обрабатывают ошибки.
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        unreadCount.value = 0
      }
      return false
    } finally {
      loadingCount.value = false
    }
  }

  /**
   * @param {number} value
   */
  function setUnreadCount(value) {
    unreadCount.value = Math.max(0, Number(value) || 0)
  }

  function clear() {
    unreadCount.value = 0
  }

  /**
   * Запускает периодическую синхронизацию unread-count.
   *
   * @param {number} [intervalMs]
   */
  function startPolling(intervalMs = 120000) {
    if (typeof window === 'undefined') return
    if (pollTimerId.value !== null) return
    pollTimerId.value = window.setInterval(() => {
      void syncUnreadCount()
    }, intervalMs)
  }

  function stopPolling() {
    if (typeof window === 'undefined') return
    if (pollTimerId.value === null) return
    window.clearInterval(pollTimerId.value)
    pollTimerId.value = null
  }

  return {
    unreadCount,
    loadingCount,
    hasUnread,
    syncUnreadCount,
    setUnreadCount,
    clear,
    startPolling,
    stopPolling,
  }
})
