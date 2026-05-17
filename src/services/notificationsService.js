import { assertOkData } from '@/api/apiEnvelope.js'
import { ApiError } from '@/api/apiError.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/notifications.js').NotificationEntity} NotificationEntity
 * @typedef {import('@/types/notifications.js').NotificationsQuery} NotificationsQuery
 * @typedef {import('@/types/tasks.js').PaginationMeta} PaginationMeta
 */

/**
 * Список уведомлений текущего пользователя.
 *
 * @param {NotificationsQuery} [params]
 * @returns {Promise<{ items: NotificationEntity[], meta: PaginationMeta }>}
 */
export async function getNotifications(params = {}) {
  try {
    const { data } = await http.get('/notifications', { params: toListQueryParams(params) })
    return assertOkPaginatedData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Пометка одного уведомления как прочитанного.
 *
 * @param {number | string} id
 * @returns {Promise<{ notification: NotificationEntity, envelope: unknown }>}
 */
export async function markNotificationRead(id) {
  try {
    const { data } = await http.patch(`/notifications/${String(id)}/read`)
    const notification = assertOkData(data)
    return { notification, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Пометка всех уведомлений пользователя как прочитанных.
 *
 * @returns {Promise<{ updated: number, envelope: unknown }>}
 */
export async function markAllNotificationsRead() {
  try {
    const { data } = await http.patch('/notifications/read-all')
    const payload = assertOkData(data)
    return {
      updated: Number(payload?.updated) || 0,
      envelope: data,
    }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Получает количество непрочитанных уведомлений пользователя.
 *
 * @returns {Promise<number>}
 */
export async function getUnreadNotificationsCount() {
  try {
    const { data } = await http.get('/notifications/unread-count')
    const payload = assertOkData(data)
    return Number(payload?.unreadCount) || 0
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * @param {NotificationsQuery} params
 */
function toListQueryParams(params) {
  const q = {}
  if (params.page) q.page = Number(params.page)
  if (params.limit) q.limit = Number(params.limit)
  return q
}

/**
 * @template T
 * @param {unknown} body
 * @returns {{ items: T[], meta: PaginationMeta }}
 */
function assertOkPaginatedData(body) {
  if (!body || typeof body !== 'object' || !('ok' in body)) {
    throw new ApiError('Некорректный ответ сервера', 'INVALID_RESPONSE')
  }

  const envelope = /** @type {{ ok: boolean; data?: unknown; meta?: unknown; error?: { code?: string; message?: string } }} */ (
    body
  )
  if (envelope.ok !== true) {
    assertOkData(body)
    throw new ApiError('Некорректный ответ списка', 'INVALID_RESPONSE')
  }

  if (!Array.isArray(envelope.data)) {
    throw new ApiError('Некорректный ответ списка', 'INVALID_RESPONSE')
  }

  const meta = normalizeMeta(envelope.meta, envelope.data.length)
  return {
    items: /** @type {T[]} */ (envelope.data),
    meta,
  }
}

/**
 * @param {unknown} raw
 * @param {number} listLength
 * @returns {PaginationMeta}
 */
function normalizeMeta(raw, listLength) {
  const m = /** @type {Partial<PaginationMeta> | null} */ (raw && typeof raw === 'object' ? raw : null)
  if (!m) return defaultMeta(listLength)
  const page = Number.isFinite(m.page) && m.page > 0 ? Number(m.page) : 1
  const limit = Number.isFinite(m.limit) && m.limit > 0 ? Number(m.limit) : Math.max(1, listLength || 20)
  const total = Number.isFinite(m.total) && m.total >= 0 ? Number(m.total) : listLength
  const totalPages = Number.isFinite(m.totalPages) && m.totalPages > 0 ? Number(m.totalPages) : Math.max(1, Math.ceil(total / limit))
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: Boolean(m.hasNextPage ?? page < totalPages),
    hasPrevPage: Boolean(m.hasPrevPage ?? page > 1),
  }
}

/**
 * @param {number} [total]
 * @returns {PaginationMeta}
 */
function defaultMeta(total = 0) {
  return {
    page: 1,
    limit: 20,
    total,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  }
}
