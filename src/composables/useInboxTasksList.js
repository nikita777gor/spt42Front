import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as tasksService from '@/services/tasksService.js'
import { enrichTasksWithAttachmentCountOnly } from '@/utils/enrichTasksWithAttachmentCount.js'
import { useAuthStore } from '@/stores/auth.js'
import { useTasksViewStore } from '@/stores/tasksView.js'
import { inboxStatusesForRoute } from '@/utils/inboxRouteStatuses.js'

const PAGE_SIZE = 10

export function useInboxTasksList() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const tasksView = useTasksViewStore()
  const { inboxSortBy: sort, inboxSortOrder: order } = storeToRefs(tasksView)

  const items = ref([])
  const loading = ref(false)
  const error = ref('')
  const pagination = ref(defaultMeta())
  const page = ref(normalizePage(route.query.page))
  /** @type {import('vue').Ref<number | null>} */
  const statusActionTaskId = ref(null)

  const cards = computed(() =>
    items.value.map((task) => ({
      ...task,
      /** @type {import('@/types/auth.js').AuthUser | null} */
      sender: task.sender ?? null,
    })),
  )

  /**
   * @param {{ silent?: boolean }} [options] silent — без полноэкранного скелетона (после PATCH статуса).
   */
  async function loadInbox(options = {}) {
    const silent = options.silent === true
    if (tasksView.displayMode !== 'list') return
    if (!silent) {
      loading.value = true
      error.value = ''
    }
    try {
      const fetched = await tasksService.getInboxTasks({
        page: page.value,
        limit: PAGE_SIZE,
        sort: sort.value,
        order: order.value,
        statuses: inboxStatusesForRoute(route.name),
      })
      items.value = await enrichTasksWithAttachmentCountOnly(fetched.items)
      pagination.value = fetched.meta
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить входящие задачи', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        if (!silent) {
          error.value = e.message
          toast.error({
            title: 'Не удалось загрузить входящие задачи',
            body: e.message,
            detail: buildDevApiErrorDetail(e),
          })
        } else {
          toast.error({
            title: 'Не удалось обновить список',
            body: e.message,
            detail: buildDevApiErrorDetail(e),
          })
        }
      } else if (!silent) {
        error.value = ''
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      if (!silent) {
        items.value = []
        pagination.value = defaultMeta()
      }
    } finally {
      if (!silent) {
        loading.value = false
      }
    }
  }

  /**
   * @param {number} taskId
   * @param {import('@/types/tasks.js').TaskStatus} nextStatus
   * @returns {Promise<boolean>}
   */
  async function changeInboxTaskStatus(taskId, nextStatus) {
    statusActionTaskId.value = taskId
    try {
      const { envelope } = await tasksService.updateTaskStatus(taskId, { status: nextStatus })
      toast.success({
        title: 'Статус обновлён',
        body: 'Задача обновлена.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await loadInbox({ silent: true })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось изменить статус задачи', 'UNKNOWN')
      toast.error({
        title: 'Не удалось изменить статус',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      if (
        e.code === 'TASK_NOT_FOUND' ||
        e.code === 'TASK_STATUS_CHANGE_FORBIDDEN' ||
        e.code === 'TASK_STATUS_CHANGE_FOR_DRAFT_FORBIDDEN' ||
        e.code === 'TASK_STATUS_INVALID'
      ) {
        await loadInbox({ silent: true })
      }
      return false
    } finally {
      statusActionTaskId.value = null
    }
  }

  async function applyListQuery() {
    await router.replace({
      name: /** @type {import('vue-router').RouteRecordName} */ (route.name),
      query: {
        ...route.query,
        page: String(page.value),
        limit: String(PAGE_SIZE),
      },
    })
  }

  watch([sort, order, () => route.name], async () => {
    page.value = 1
    await applyListQuery()
    await loadInbox()
  })

  watch(page, async () => {
    await applyListQuery()
    await loadInbox()
  })

  watch(
    () => route.query.page,
    (p) => {
      page.value = normalizePage(p)
    },
  )

  watch(
    () => tasksView.displayMode,
    async (mode) => {
      if (mode === 'list') {
        await loadInbox()
      }
    },
  )

  onMounted(() => {
    void loadInbox()
  })

  return {
    cards,
    loading,
    error,
    sort,
    order,
    pagination,
    hasNextPage: computed(() => pagination.value.hasNextPage),
    hasPrevPage: computed(() => pagination.value.hasPrevPage),
    loadInbox,
    nextPage() {
      if (!pagination.value.hasNextPage) return
      page.value += 1
    },
    prevPage() {
      if (!pagination.value.hasPrevPage) return
      page.value -= 1
    },
    statusActionTaskId,
    changeInboxTaskStatus,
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

