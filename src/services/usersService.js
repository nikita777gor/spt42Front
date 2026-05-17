import { assertOkData } from '@/api/apiEnvelope.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/auth.js').AuthUser} AuthUser
 */

/**
 * Список пользователей для назначения исполнителя (и др. сценариев «другие пользователи»).
 * Сервер исключает текущего залогиненного пользователя — на клиенте не фильтруйте по `auth.user.id`.
 *
 * @returns {Promise<AuthUser[]>}
 */
export async function fetchUsers() {
  try {
    const { data } = await http.get('/users')
    return assertOkData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}
