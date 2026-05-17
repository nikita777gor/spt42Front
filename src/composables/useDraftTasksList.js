import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as tasksService from '@/services/tasksService.js'
import { enrichTasksWithAttachmentCountOnly } from '@/utils/enrichTasksWithAttachmentCount.js'
import { useAssignableUsersStore } from '@/stores/assignableUsers.js'
import { useAuthStore } from '@/stores/auth.js'

const SORT_OPTIONS = [
  { value: 'date', label: 'По дате' },
  { value: 'priority', label: 'По приоритету' },
  { value: 'deadline', label: 'По сроку' },
]

const ORDER_ITEMS = [
  { value: 'asc', label: 'По возрастанию', ariaLabel: 'По возрастанию' },
  { value: 'desc', label: 'По убыванию', ariaLabel: 'По убыванию' },
]
const PAGE_SIZE = 10

/**
 * Загрузка / фильтрация черновиков текущего пользователя, синхронизированная с query в URL.
 */
export function useDraftTasksList() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const assignableUsers = useAssignableUsersStore()
  const { users } = storeToRefs(assignableUsers)

  const drafts = ref([])
  const loading = ref(false)
  const submittingDraftId = ref(null)
  const deletingDraftId = ref(null)
  const pagination = ref(defaultMeta())

  const sort = ref(normalizeSort(route.query.sort))
  const order = ref(normalizeOrder(route.query.order))
  const page = ref(normalizePage(route.query.page))

  const usersMap = computed(() => {
    /** @type {Map<number, import('@/types/auth.js').AuthUser>} */
    const map = new Map()
    for (const u of users.value) map.set(u.id, u)
    return map
  })

  const draftCards = computed(() =>
    drafts.value.map((task) => ({
      ...task,
      assignee: usersMap.value.get(task.assigneeId) || null,
    })),
  )

  async function loadDrafts() {
    loading.value = true
    try {
      const fetchedDrafts = await tasksService.getMyDraftTasks({
        page: page.value,
        limit: PAGE_SIZE,
        sort: sort.value,
        order: order.value,
      })
      drafts.value = await enrichTasksWithAttachmentCountOnly(fetchedDrafts.items)
      pagination.value = fetchedDrafts.meta
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить черновики', 'UNKNOWN')
      toast.error({
        title: 'Не удалось загрузить черновики',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      drafts.value = []
      pagination.value = defaultMeta()
    } finally {
      loading.value = false
    }
  }

  /**
   * @param {number} id
   */
  async function publishDraft(id) {
    submittingDraftId.value = id
    try {
      const { envelope } = await tasksService.updateDraft(id, { publish: true })
      toast.success({
        title: 'Черновик опубликован',
        body: 'Задача перенесена в отправленные.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await loadDrafts()
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось опубликовать черновик', 'UNKNOWN')
      toast.error({
        title: 'Не удалось опубликовать черновик',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      return false
    } finally {
      submittingDraftId.value = null
    }
  }

  /**
   * Удаление черновика создателем (`DELETE /tasks/:id`).
   *
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async function deleteDraft(id) {
    deletingDraftId.value = id
    try {
      const data = await tasksService.deleteTask(id)
      await loadDrafts()
      toast.success({
        title: 'Черновик удалён',
        body: 'Черновик удалён без возможности восстановления.',
        detail: import.meta.env.DEV ? JSON.stringify(data, null, 2) : '',
      })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось удалить черновик', 'UNKNOWN')
      toast.error({
        title: 'Не удалось удалить черновик',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      deletingDraftId.value = null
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
    delete query.status
    delete query.statuses

    await router.replace({ name: 'TasksDrafts', query })
  }

  watch([sort, order], async () => {
    page.value = 1
    await applyFiltersToQuery()
    await loadDrafts()
  })

  watch(page, async () => {
    await applyFiltersToQuery()
    await loadDrafts()
  })

  watch(
    () => route.query,
    (q) => {
      sort.value = normalizeSort(q.sort)
      order.value = normalizeOrder(q.order)
      page.value = normalizePage(q.page)
    },
  )

  onMounted(() => {
    void assignableUsers.load()
    void loadDrafts()
  })

  return {
    draftCards,
    loading,
    sort,
    order,
    page,
    pagination,
    hasNextPage: computed(() => pagination.value.hasNextPage),
    hasPrevPage: computed(() => pagination.value.hasPrevPage),
    sortOptions: SORT_OPTIONS,
    orderItems: ORDER_ITEMS,
    loadDrafts,
    publishDraft,
    deleteDraft,
    submittingDraftId,
    deletingDraftId,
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

