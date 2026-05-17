import axios from 'axios'

import { ApiError } from '@/api/apiError.js'

/**
 * Превращает ответ/ошибку axios в {@link ApiError}, учитывая тело { ok: false, error }.
 * @param {unknown} err
 * @returns {ApiError}
 */
export function parseAxiosApiError(err) {
  if (err instanceof ApiError) return err

  if (axios.isAxiosError(err)) {
    const data = err.response?.data
    if (
      data &&
      typeof data === 'object' &&
      data.ok === false &&
      data.error &&
      typeof data.error.message === 'string'
    ) {
      const rawCode = typeof data.error.code === 'string' ? data.error.code : 'API_ERROR'
      const code = normalizeApiErrorCode(rawCode, err.response?.status)
      const message = data.error.message.trim() || 'Запрос отклонён'
      return new ApiError(message, code, err)
    }

    if (!err.response) {
      return new ApiError('Нет соединения с сервером', 'NETWORK', err)
    }

    const status = err.response.status
    return new ApiError(`Ошибка сервера (${String(status)})`, normalizeApiErrorCode(`HTTP_${String(status)}`, status), err)
  }

  return ApiError.fromUnknown(err)
}

/**
 * Приводит auth-коды backend к стабильным кодам клиента,
 * чтобы экраны корректно отрабатывали logout/redirect без лишних тостов.
 *
 * @param {string} code
 * @param {number | undefined} status
 */
function normalizeApiErrorCode(code, status) {
  if (code === 'AUTH_TOKEN_MISSING') return 'AUTH_TOKEN_MISSING'
  if (code.startsWith('AUTH_TOKEN_')) return 'AUTH_TOKEN_INVALID'
  if (status === 401 || status === 403) return 'AUTH_TOKEN_INVALID'
  if (code === 'HTTP_401' || code === 'HTTP_403') return 'AUTH_TOKEN_INVALID'
  return code
}
