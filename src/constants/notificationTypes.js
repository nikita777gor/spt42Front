/**
 * Централизованная конфигурация типов уведомлений для UI.
 * При добавлении нового backend type достаточно расширить этот объект.
 */
export const NOTIFICATION_TYPE_VIEW = Object.freeze({
  TASK_ASSIGNED: {
    label: 'Назначена задача',
    badgeClass: 'badge-info',
    icon: 'assigned',
  },
  TASK_STATUS_CHANGED: {
    label: 'Изменение статуса',
    badgeClass: 'badge-warning',
    icon: 'status',
  },
})

/**
 * @param {string} type
 */
export function notificationTypeView(type) {
  return (
    NOTIFICATION_TYPE_VIEW[type] || {
      label: type,
      badgeClass: 'badge-ghost',
      icon: 'default',
    }
  )
}
