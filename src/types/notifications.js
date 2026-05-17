/**
 * @typedef {'TASK_ASSIGNED' | 'TASK_STATUS_CHANGED'} NotificationType
 */

/**
 * @typedef {Object} NotificationEntity
 * @property {number} id
 * @property {number} userId
 * @property {number | null} taskId
 * @property {NotificationType} type
 * @property {string} title
 * @property {string} message
 * @property {boolean} isRead
 * @property {string | null} readAt
 * @property {Record<string, unknown> | null} payload
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} NotificationsQuery
 * @property {number} [page]
 * @property {number} [limit]
 */

export {}
