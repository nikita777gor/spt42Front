import { computed, onMounted, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as tasksService from '@/services/tasksService.js'
import { useAuthStore } from '@/stores/auth.js'
import { useTasksViewStore } from '@/stores/tasksView.js'
import { getInboxKanbanStatusChange, INBOX_KANBAN_COLUMNS } from '@/utils/inboxKanban.js'

const KANBAN_PAGE_SIZE = 10

/** @returns {import('@/types/tasks.js').PaginationMeta} */
function defaultMeta() {
  return {
    page: 1,
    limit: KANBAN_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  }
}

/**
 * @returns {{
 *   items: import('@/types/tasks.js').InboxTaskEntity[],
 *   pagination: import('@/types/tasks.js').PaginationMeta,
 *   page: number,
 *   loading: boolean,
 *   error: string,
 * }}
 */
function createColumnState() {
  return {
    items: [],
    pagination: defaultMeta(),
    page: 1,
    loading: false,
    error: '',
  }
}

/** @returns {Record<import('@/types/tasks.js').TaskStatus, ReturnType<typeof createColumnState>>} */
function emptyColumnsState() {
  return {
    PENDING: createColumnState(),
    IN_PROGRESS: createColumnState(),
    DONE: createColumnState(),
    CANCELLED: createColumnState(),
  }
}

/**
 * Входящие в режиме канбана:
 * каждая колонка грузится отдельно по своему статусу и странице (по 10 задач на колонку).
 */
export function useInboxKanban() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const tasksView = useTasksViewStore()
  const { inboxSortBy: sort, inboxSortOrder: order } = storeToRefs(tasksView)

  const authRedirectInProgress = ref(false)
  /** @type {import('vue').Ref<number | null>} */
  const statusActionTaskId = ref(null)

  const columns = reactive(emptyColumnsState())
  const boardColumns = INBOX_KANBAN_COLUMNS.map((col) => ({
    ...col,
    queryKey: `${col.status.toLowerCase()}Page`,
  }))
  const loading = computed(() => boardColumns.some((col) => columns[col.status].loading))

  /** @type {import('vue').Ref<Record<import('@/types/tasks.js').TaskStatus, import('@/types/tasks.js').InboxTaskEntity[]> | null>} */
  const dragBaseline = ref(null)

  const draggableGroup = { name: 'inbox-kanban', pull: true, put: true }
  const draggableOptions = {
    // `sort: false` блокирует не только переупорядочивание, но и перенос между списками в Sortable.
    // Переупорядочивание в рамках одной колонки мы и так откатываем в onKanbanDragEnd.
    sort: true,
    animation: 180,
    filter: '.kanban-task-card--static',
    preventOnFilter: false,
    ghostClass: 'opacity-50',
    // Sortable ожидает один CSS-токен; строка с пробелом вызывает InvalidCharacterError.
    chosenClass: 'ring-2',
  }

  function snapshotColumns() {
    /** @type {Record<import('@/types/tasks.js').TaskStatus, import('@/types/tasks.js').InboxTaskEntity[]>} */
    const snap = {
      PENDING: [],
      IN_PROGRESS: [],
      DONE: [],
      CANCELLED: [],
    }
    for (const { status } of boardColumns) {
      snap[status] = columns[status].items.slice()
    }
    return snap
  }

  function restoreColumns(snap) {
    for (const { status } of boardColumns) {
      columns[status].items.splice(0, columns[status].items.length, ...(snap[status] ?? []))
    }
  }

  function initPagesFromQuery() {
    for (const col of boardColumns) {
      columns[col.status].page = normalizePage(route.query[col.queryKey])
    }
  }

  async function applyKanbanQuery() {
    /** @type {Record<string, string>} */
    const perColumnPageQuery = {}
    for (const col of boardColumns) {
      perColumnPageQuery[col.queryKey] = String(columns[col.status].page)
    }
    await router.replace({
      name: /** @type {import('vue-router').RouteRecordName} */ (route.name),
      query: {
        ...route.query,
        ...perColumnPageQuery,
        limit: String(KANBAN_PAGE_SIZE),
      },
    })
  }

  /**
   * @param {import('@/types/tasks.js').TaskStatus} status
   * @param {{ silent?: boolean }} [options]
   */
  async function loadColumn(status, options = {}) {
    const state = columns[status]
    const silent = options.silent === true
    if (!silent) {
      state.loading = true
      state.error = ''
    }
    try {
      const fetched = await tasksService.getInboxTasks({
        page: state.page,
        limit: KANBAN_PAGE_SIZE,
        sort: sort.value,
        order: order.value,
        statuses: [status],
      })
      state.items = fetched.items
      state.pagination = fetched.meta
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить задачи колонки', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      const columnLabel = boardColumns.find((c) => c.status === status)?.label || status
      if (!isAuthError) {
        if (!silent) {
          state.error = e.message
        }
        toast.error({
          title: `Не удалось загрузить «${columnLabel}»`,
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      }
      if (isAuthError && !authRedirectInProgress.value) {
        authRedirectInProgress.value = true
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      if (!silent) {
        state.items = []
        state.pagination = defaultMeta()
      }
    } finally {
      if (!silent) {
        state.loading = false
      }
    }
  }

  /**
   * @param {{ silent?: boolean }} [options]
   */
  async function loadKanban(options = {}) {
    if (tasksView.displayMode !== 'kanban') return
    for (const col of boardColumns) {
      await loadColumn(col.status, options)
    }
  }

  /**
   * @param {number} taskId
   * @param {import('@/types/tasks.js').TaskStatus} nextStatus
   * @returns {Promise<boolean>}
   */
  async function changeKanbanTaskStatus(taskId, nextStatus) {
    statusActionTaskId.value = taskId
    try {
      const { envelope } = await tasksService.updateTaskStatus(taskId, { status: nextStatus })
      toast.success({
        title: 'Статус обновлён',
        body: 'Задача обновлена.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await loadKanban({ silent: true })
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
        await loadKanban({ silent: true })
      }
      return false
    } finally {
      statusActionTaskId.value = null
    }
  }

  function onKanbanDragStart() {
    dragBaseline.value = snapshotColumns()
  }

  /**
   * После drop между колонками модель уже изменена Sortable — откатываем к снимку и при допустимом переходе возвращаем данные для модалки.
   *
   * @param {import('sortablejs').SortableEvent} evt
   * @returns {{ taskId: number, action: string, nextStatus: import('@/types/tasks.js').TaskStatus } | null}
   */
  function onKanbanDragEnd(evt) {
    const baseline = dragBaseline.value
    dragBaseline.value = null

    if (!baseline || evt.from === evt.to) {
      if (baseline) restoreColumns(baseline)
      return null
    }

    const rawId = evt.item?.dataset?.taskId
    const taskId = rawId != null ? Number(rawId) : NaN
    const toHost = evt.to?.closest?.('[data-kanban-status]')
    const targetStatus = toHost?.dataset?.kanbanStatus

    /** @type {import('@/types/tasks.js').InboxTaskEntity | undefined} */
    let task
    for (const { status } of boardColumns) {
      task = baseline[status].find((t) => t.id === taskId)
      if (task) break
    }

    restoreColumns(baseline)

    if (!task || !targetStatus || Number.isNaN(taskId)) {
      return null
    }

    const change = getInboxKanbanStatusChange(
      task.status,
      /** @type {import('@/types/tasks.js').TaskStatus} */ (targetStatus),
    )
    if (!change) {
      toast.error({
        title: 'Перемещение недоступно',
        body: 'Такой переход статуса для задачи не поддерживается. Используйте допустимые колонки.',
      })
      return null
    }

    return { taskId, action: change.action, nextStatus: change.nextStatus }
  }

  watch([sort, order], async () => {
    for (const { status } of boardColumns) {
      columns[status].page = 1
    }
    await applyKanbanQuery()
    await loadKanban()
  })

  watch(
    () => route.fullPath,
    async () => {
      if (tasksView.displayMode !== 'kanban') return
      let hasPageDiff = false
      for (const col of boardColumns) {
        const next = normalizePage(route.query[col.queryKey])
        if (next !== columns[col.status].page) {
          columns[col.status].page = next
          hasPageDiff = true
        }
      }
      if (hasPageDiff) {
        await loadKanban()
      }
    },
  )

  watch(
    () => tasksView.displayMode,
    async (mode) => {
      if (mode === 'kanban') {
        await loadKanban()
      }
    },
  )

  onMounted(() => {
    initPagesFromQuery()
    void loadKanban()
  })

  return {
    columns,
    loading,
    boardColumns,
    draggableGroup,
    draggableOptions,
    statusActionTaskId,
    loadKanban,
    async nextPage(status) {
      const state = columns[status]
      if (!state.pagination.hasNextPage) return
      state.page += 1
      await applyKanbanQuery()
      await loadColumn(status)
    },
    async prevPage(status) {
      const state = columns[status]
      if (!state.pagination.hasPrevPage) return
      state.page -= 1
      await applyKanbanQuery()
      await loadColumn(status)
    },
    changeKanbanTaskStatus,
    onKanbanDragStart,
    onKanbanDragEnd,
  }
}

function normalizePage(raw) {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.floor(n)
}
