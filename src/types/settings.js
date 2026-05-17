/**
 * @typedef {Object} NotificationChannelEmail
 * @property {boolean} enabled
 * @property {string | null} address
 */

/**
 * @typedef {Object} NotificationChannelTelegram
 * @property {boolean} enabled
 * @property {string | null} username
 */

/**
 * @typedef {Object} AccountSettingsEntity
 * @property {number} userId
 * @property {{ email: NotificationChannelEmail, telegram: NotificationChannelTelegram }} notifications
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} UpdateAccountSettingsPayload
 * @property {{ email: NotificationChannelEmail, telegram: NotificationChannelTelegram }} notifications
 */

export {}
