/**
 * Фильтр статусов для GET /tasks/inbox по имени дочернего маршрута вкладки.
 *
 * @param {string | symbol | null | undefined} routeName
 * @returns {import('@/types/tasks.js').TaskStatus[] | undefined}
 */
export function inboxStatusesForRoute(routeName) {
  const name = typeof routeName === 'string' ? routeName : String(routeName ?? '')
  switch (name) {
    case 'TasksActive':
      return ['PENDING']
    case 'TasksTaken':
      return ['IN_PROGRESS']
    case 'TasksCompleted':
      return ['DONE']
    case 'TasksCancelled':
      return ['CANCELLED']
    case 'TasksAll':
    default:
      return undefined
  }
}
