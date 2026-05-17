import axios from 'axios'

import { assertOkData } from '@/api/apiEnvelope.js'
import { ApiError } from '@/api/apiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/auth.js').LoginPayload} LoginPayload
 * @typedef {import('@/types/auth.js').LoginResponseData} LoginResponseData
 */

/**
 * @param {LoginPayload} payload
 * @returns {Promise<LoginResponseData>}
 */
export async function login(payload) {
  try {
    const { data } = await http.post('/auth/login', {
      login: payload.login,
      password: payload.password,
    })
    return assertOkData(data)
  } catch (err) {
    if (err instanceof ApiError) throw err
    throw mapLoginError(err)
  }
}

export async function logout() {
  try {
    await http.post('/auth/logout')
  } catch {
    /* сессия всё равно сбрасывается локально */
  }
}

/**
 * @param {unknown} err
 * @returns {ApiError}
 */
function mapLoginError(err) {
  if (!axios.isAxiosError(err)) {
    return ApiError.fromUnknown(err)
  }

  const body = err.response?.data
  if (
    body &&
    typeof body === 'object' &&
    body.ok === false &&
    body.error &&
    typeof body.error.message === 'string'
  ) {
    const code = typeof body.error.code === 'string' ? body.error.code : 'API_ERROR'
    return new ApiError(body.error.message, code)
  }

  const status = err.response?.status
  if (status === 401 || status === 403) {
    return new ApiError('Неверный логин или пароль', 'UNAUTHORIZED')
  }

  if (!err.response) {
    return new ApiError('Нет соединения с сервером', 'NETWORK')
  }

  return new ApiError('Не удалось войти', `HTTP_${String(status ?? '0')}`)
}
