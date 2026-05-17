import { defineStore } from 'pinia'

/**
 * Конфигурация основной навигации (shell).
 * Элемент с `children` — раскрываемая группа; с `to` — одиночная ссылка.
 */
export const useNavigationStore = defineStore('navigation', () => {
  const brandTitle = 'Курс'

  const primaryNavItems = [
    {
      id: 'tasks',
      label: 'Задачи',
      children: [
        {
          id: 'tasks-inbox',
          label: 'Входящие',
          to: { name: 'TasksAll' },
          matchesRouteNames: [
            'TasksAll',
            'TasksActive',
            'TasksTaken',
            'TasksCompleted',
            'TasksCancelled',
            'TaskInboxDetails',
          ],
        },
        {
          id: 'tasks-sent',
          label: 'Отправленные',
          to: { name: 'TasksSent' },
          matchesRouteNames: ['TasksSent', 'TaskSentEdit', 'TaskSentDetails'],
        },
        {
          id: 'tasks-drafts',
          label: 'Черновики',
          to: { name: 'TasksDrafts' },
          matchesRouteNames: ['TasksDrafts', 'TaskDraftDetails', 'TaskDraftEdit'],
        },
        {
          id: 'tasks-new',
          label: 'Новая задача',
          to: { name: 'TaskNew' },
          matchesRouteNames: ['TaskNew'],
        },
      ],
      activeRouteNames: [
        'TasksAll',
        'TasksActive',
        'TasksTaken',
        'TasksCompleted',
        'TasksCancelled',
        'TaskInboxDetails',
        'TasksSent',
        'TaskSentEdit',
        'TaskSentDetails',
        'TasksDrafts',
        'TaskDraftDetails',
        'TaskDraftEdit',
        'TaskNew',
      ],
    },
    {
      id: 'notifications',
      label: 'Уведомления',
      to: { name: 'Notifications' },
      icon: 'notifications',
      activeRouteNames: ['Notifications'],
    },
    {
      id: 'settings',
      label: 'Настройки',
      to: { name: 'Settings' },
      icon: 'settings',
      activeRouteNames: ['Settings'],
    },
  ]

  /**
   * @param {string | symbol | null | undefined} routeName
   * @param {{ activeRouteNames: string[] }} item
   */
  function isNavItemActive(routeName, item) {
    if (!routeName) return false
    return item.activeRouteNames.includes(routeName)
  }

  return {
    brandTitle,
    primaryNavItems,
    isNavItemActive,
  }
})
