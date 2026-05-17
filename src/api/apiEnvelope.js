import { ApiError } from '@/api/apiError.js'

/**
 * Разбирает тело ответа API: { ok: true, data } | { ok: false, error }.
 * @template T
 * @param {unknown} body
 * @returns {T}
 */
export function assertOkData(body) {
  if (!body || typeof body !== 'object' || !('ok' in body)) {
    throw new ApiError('Некорректный ответ сервера', 'INVALID_RESPONSE')
  }

  const envelope = /** @type {{ ok: boolean; data?: T; error?: { code?: string; message?: string } }} */ (
    body
  )

  if (envelope.ok === true) {
    return /** @type {T} */ (envelope.data)
  }

  const err = envelope.error
  const message = err?.message?.trim() || 'Запрос отклонён'
  const code = err?.code?.trim() || 'API_ERROR'
  throw new ApiError(message, code)
}
