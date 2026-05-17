/**
 * Колонки канбана входящих (порядок слева направо).
 * Подписи совпадают с вкладками списка в `tasksView.inboxListSegments`.
 *
 * @type {ReadonlyArray<{ status: import('@/types/tasks.js').TaskStatus, label: string }>}
 */
export const INBOX_KANBAN_COLUMNS = Object.freeze([
  { status: 'PENDING', label: 'В ожидании' },
  { status: 'IN_PROGRESS', label: 'В работе' },
  { status: 'DONE', label: 'Выполненные' },
  { status: 'CANCELLED', label: 'Отменённые' },
])

/**
 * Допустимые переходы статуса для исполнителя (как у кнопок во входящих).
 *
 * @param {import('@/types/tasks.js').TaskStatus} fromStatus
 * @param {import('@/types/tasks.js').TaskStatus} toStatus
 * @returns {{ action: 'start' | 'complete' | 'cancel', nextStatus: import('@/types/tasks.js').TaskStatus } | null}
 */
export function getInboxKanbanStatusChange(fromStatus, toStatus) {
  if (fromStatus === toStatus) return null
  if (fromStatus === 'PENDING' && toStatus === 'IN_PROGRESS') {
    return { action: 'start', nextStatus: 'IN_PROGRESS' }
  }
  if (fromStatus === 'PENDING' && toStatus === 'CANCELLED') {
    return { action: 'cancel', nextStatus: 'CANCELLED' }
  }
  if (fromStatus === 'IN_PROGRESS' && toStatus === 'DONE') {
    return { action: 'complete', nextStatus: 'DONE' }
  }
  if (fromStatus === 'IN_PROGRESS' && toStatus === 'CANCELLED') {
    return { action: 'cancel', nextStatus: 'CANCELLED' }
  }
  return null
}
