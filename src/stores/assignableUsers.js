import { defineStore } from 'pinia'
import { ref } from 'vue'

import { ApiError } from '@/api/apiError.js'
import * as usersService from '@/services/usersService.js'
import { useAuthStore } from '@/stores/auth.js'

/**
 * Кэш GET /users для выбора исполнителя.
 * Сервер не возвращает текущего пользователя — клиент не фильтрует список.
 * Инвалидация: {@link invalidate} (после входа/выхода и т.п.).
 */
export const useAssignableUsersStore = defineStore('assignableUsers', () => {
  /** @type {import('vue').Ref<import('@/types/auth.js').AuthUser[]>} */
  const users = ref([])
  const loading = ref(false)
  const error = ref('')
  /** Для какого user.id загружен текущий список (null — нужна загрузка). */
  /** @type {import('vue').Ref<number | null>} */
  const fetchedForUserId = ref(null)

  function invalidate() {
    users.value = []
    error.value = ''
    fetchedForUserId.value = null
  }

  /**
   * @param {{ force?: boolean }} [opts] force — перезапрос даже при том же пользователе (ошибка ASSIGNEE_NOT_FOUND, кнопка «Повторить»).
   */
  async function load(opts = {}) {
    const { force = false } = opts
    const auth = useAuthStore()
    const uid = auth.user?.id
    if (!uid) {
      invalidate()
      return
    }
    if (!force && fetchedForUserId.value === uid) return

    loading.value = true
    error.value = ''
    try {
      users.value = await usersService.fetchUsers()
      fetchedForUserId.value = uid
    } catch (err) {
      users.value = []
      fetchedForUserId.value = null
      error.value = err instanceof ApiError ? err.message : 'Не удалось загрузить пользователей'
    } finally {
      loading.value = false
    }
  }

  return {
    users,
    loading,
    error,
    fetchedForUserId,
    load,
    invalidate,
  }
})
