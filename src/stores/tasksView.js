import { defineStore } from 'pinia'
import { ref } from 'vue'

/** @typedef {'list' | 'kanban'} TasksDisplayMode */
/** @typedef {'date' | 'priority' | 'deadline'} InboxSortField */
/** @typedef {'asc' | 'desc'} SortOrder */

const DISPLAY_MODE_STORAGE_KEY = 'tasks:view:inbox:displayMode'

/**
 * Режим отображения входящих, фильтр статуса (маршруты) и параметры сортировки списка.
 * sortBy / sortOrder совместимы с API: sort=date|priority|deadline, order=asc|desc.
 */
export const useTasksViewStore = defineStore('tasksView', () => {
  /** @type {import('vue').Ref<TasksDisplayMode>} */
  const displayMode = ref(readStoredDisplayMode())

  const displayModeOptions = [
    {
      value: /** @type {TasksDisplayMode} */ ('list'),
      label: 'Список',
      ariaLabel: 'Отображение списком',
    },
    {
      value: /** @type {TasksDisplayMode} */ ('kanban'),
      label: 'Канбан',
      ariaLabel: 'Отображение канбан-доской',
    },
  ]

  /**
   * Сегменты статуса для режима «список» (соответствуют маршрутам inbox/*).
   */
  const inboxListSegments = [
    { routeName: 'TasksAll', label: 'Все задачи', to: { name: 'TasksAll' } },
    { routeName: 'TasksActive', label: 'В ожидании', to: { name: 'TasksActive' } },
    { routeName: 'TasksTaken', label: 'В работе', to: { name: 'TasksTaken' } },
    { routeName: 'TasksCompleted', label: 'Выполненные', to: { name: 'TasksCompleted' } },
    { routeName: 'TasksCancelled', label: 'Отменённые', to: { name: 'TasksCancelled' } },
  ]

  /** @type {import('vue').Ref<InboxSortField>} */
  const inboxSortBy = ref('date')

  /** @type {import('vue').Ref<SortOrder>} */
  const inboxSortOrder = ref('desc')

  const inboxSortFieldOptions = [
    { value: /** @type {InboxSortField} */ ('date'), label: 'По дате', ariaLabel: 'Сортировать по дате создания' },
    {
      value: /** @type {InboxSortField} */ ('priority'),
      label: 'По приоритету',
      ariaLabel: 'Сортировать по приоритету',
    },
    {
      value: /** @type {InboxSortField} */ ('deadline'),
      label: 'По сроку',
      ariaLabel: 'Сортировать по сроку выполнения',
    },
  ]

  /** @param {TasksDisplayMode} mode */
  function setDisplayMode(mode) {
    displayMode.value = mode
    writeStoredDisplayMode(mode)
  }

  /** @param {InboxSortField} field */
  function setInboxSortBy(field) {
    inboxSortBy.value = field
  }

  /** @param {SortOrder} order */
  function setInboxSortOrder(order) {
    inboxSortOrder.value = order
  }

  return {
    displayMode,
    displayModeOptions,
    inboxListSegments,
    inboxSortBy,
    inboxSortOrder,
    inboxSortFieldOptions,
    setDisplayMode,
    setInboxSortBy,
    setInboxSortOrder,
  }
})

/**
 * @returns {TasksDisplayMode}
 */
function readStoredDisplayMode() {
  if (typeof window === 'undefined') return 'list'
  const raw = window.localStorage.getItem(DISPLAY_MODE_STORAGE_KEY)
  return raw === 'kanban' ? 'kanban' : 'list'
}

/**
 * @param {TasksDisplayMode} mode
 */
function writeStoredDisplayMode(mode) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(DISPLAY_MODE_STORAGE_KEY, mode)
}
