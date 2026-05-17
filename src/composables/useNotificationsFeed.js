import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as notificationsService from '@/services/notificationsService.js'
import { useAuthStore } from '@/stores/auth.js'
import { useNotificationsStore } from '@/stores/notifications.js'

const PAGE_SIZE = 20

export function useNotificationsFeed() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const notifications = useNotificationsStore()

  const items = ref([])
  const loading = ref(false)
  const error = ref('')
  const pagination = ref(defaultMeta())
  const page = ref(normalizePage(route.query.page))
  const readAllInFlight = ref(false)
  const hasAttemptedMarkAll = ref(false)

  async function loadNotifications() {
    loading.value = true
    error.value = ''
    try {
      const fetched = await notificationsService.getNotifications({
        page: page.value,
        limit: PAGE_SIZE,
      })
      items.value = fetched.items
      pagination.value = fetched.meta
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить уведомления', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        error.value = e.message
        toast.error({
          title: 'Не удалось загрузить уведомления',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      } else {
        items.value = []
        pagination.value = defaultMeta()
      }
    } finally {
      loading.value = false
    }
  }

  async function markAllAsReadAfterLoad() {
    if (readAllInFlight.value || hasAttemptedMarkAll.value) return
    readAllInFlight.value = true
    hasAttemptedMarkAll.value = true
    try {
      await notificationsService.markAllNotificationsRead()
      // По бизнес-правилу после входа в раздел счётчик непрочитанных скрываем.
      notifications.setUnreadCount(0)
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось отметить уведомления прочитанными', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
    } finally {
      readAllInFlight.value = false
    }
  }

  async function applyQuery() {
    await router.replace({
      name: /** @type {import('vue-router').RouteRecordName} */ (route.name),
      query: {
        ...route.query,
        page: String(page.value),
        limit: String(PAGE_SIZE),
      },
    })
  }

  watch(page, async () => {
    await applyQuery()
    await loadNotifications()
  })

  watch(
    () => route.query.page,
    (p) => {
      page.value = normalizePage(p)
    },
  )

  onMounted(() => {
    void (async () => {
      await loadNotifications()
      await markAllAsReadAfterLoad()
    })()
  })

  return {
    items,
    loading,
    error,
    pagination,
    hasNextPage: computed(() => pagination.value.hasNextPage),
    hasPrevPage: computed(() => pagination.value.hasPrevPage),
    loadNotifications,
    nextPage() {
      if (!pagination.value.hasNextPage) return
      page.value += 1
    },
    prevPage() {
      if (!pagination.value.hasPrevPage) return
      page.value -= 1
    },
  }
}

function normalizePage(raw) {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.floor(n)
}

function defaultMeta() {
  return {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  }
}
