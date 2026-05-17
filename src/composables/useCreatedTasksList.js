import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as tasksService from '@/services/tasksService.js'
import { enrichTasksWithAttachmentCountOnly } from '@/utils/enrichTasksWithAttachmentCount.js'
import { useAuthStore } from '@/stores/auth.js'

const SORT_OPTIONS = [
  { value: 'date', label: 'По дате' },
  { value: 'priority', label: 'По приоритету' },
  { value: 'deadline', label: 'По сроку' },
]

const STATUS_OPTIONS = [
  { value: '', label: 'Все статусы' },
  { value: 'PENDING', label: 'В ожидании' },
  { value: 'IN_PROGRESS', label: 'В работе' },
  { value: 'DONE', label: 'Выполнена' },
  { value: 'CANCELLED', label: 'Отменена' },
]

const ORDER_ITEMS = [
  { value: 'asc', label: 'По возрастанию', ariaLabel: 'По возрастанию' },
  { value: 'desc', label: 'По убыванию', ariaLabel: 'По убыванию' },
]
const PAGE_SIZE = 10

export function useCreatedTasksList() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()

  const items = ref([])
  const loading = ref(false)
  const error = ref('')
  const deletingTaskId = ref(null)
  const pagination = ref(defaultMeta())

  const sort = ref(normalizeSort(route.query.sort))
  const order = ref(normalizeOrder(route.query.order))
  const status = ref(normalizeStatus(route.query.status))
  const page = ref(normalizePage(route.query.page))

  const cards = computed(() =>
    items.value.map((task) => ({
      ...task,
      assignee: task.assignee || null,
    })),
  )

  async function loadCreatedTasks() {
    loading.value = true
    error.value = ''
    try {
      const fetched = await tasksService.getCreatedTasks({
        page: page.value,
        limit: PAGE_SIZE,
        sort: sort.value,
        order: order.value,
        status: status.value || undefined,
      })
      items.value = await enrichTasksWithAttachmentCountOnly(fetched.items)
      pagination.value = fetched.meta
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить отправленные задачи', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        error.value = e.message
        toast.error({
          title: 'Не удалось загрузить отправленные задачи',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      } else {
        error.value = ''
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      items.value = []
      pagination.value = defaultMeta()
    } finally {
      loading.value = false
    }
  }

  async function applyFiltersToQuery() {
    const query = {
      ...route.query,
      sort: sort.value,
      order: order.value,
      page: String(page.value),
      limit: String(PAGE_SIZE),
    }
    if (status.value) query.status = status.value
    else delete query.status
    delete query.statuses
    await router.replace({ name: 'TasksSent', query })
  }

  watch([sort, order, status], async () => {
    page.value = 1
    await applyFiltersToQuery()
    await loadCreatedTasks()
  })

  watch(page, async () => {
    await applyFiltersToQuery()
    await loadCreatedTasks()
  })

  watch(
    () => route.query,
    (q) => {
      sort.value = normalizeSort(q.sort)
      order.value = normalizeOrder(q.order)
      status.value = normalizeStatus(q.status)
      page.value = normalizePage(q.page)
    },
  )

  onMounted(() => {
    void loadCreatedTasks()
  })

  /**
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async function deleteCreatedTask(id) {
    deletingTaskId.value = id
    try {
      const data = await tasksService.deleteTask(id)
      await loadCreatedTasks()
      toast.success({
        title: 'Задача удалена',
        body: 'Задача удалена из списка отправленных.',
        detail: import.meta.env.DEV ? JSON.stringify(data, null, 2) : '',
      })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось удалить задачу', 'UNKNOWN')
      toast.error({
        title: 'Не удалось удалить задачу',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      deletingTaskId.value = null
    }
  }

  return {
    cards,
    loading,
    error,
    sort,
    order,
    status,
    page,
    pagination,
    hasNextPage: computed(() => pagination.value.hasNextPage),
    hasPrevPage: computed(() => pagination.value.hasPrevPage),
    sortOptions: SORT_OPTIONS,
    statusOptions: STATUS_OPTIONS,
    orderItems: ORDER_ITEMS,
    loadCreatedTasks,
    deleteCreatedTask,
    deletingTaskId,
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

function normalizeSort(raw) {
  return raw === 'priority' || raw === 'deadline' ? raw : 'date'
}

function normalizeOrder(raw) {
  return raw === 'asc' ? 'asc' : 'desc'
}

function normalizeStatus(raw) {
  if (raw === 'PENDING' || raw === 'IN_PROGRESS' || raw === 'DONE' || raw === 'CANCELLED') return raw
  return ''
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

