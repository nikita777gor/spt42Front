import { assertOkData } from '@/api/apiEnvelope.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/settings.js').AccountSettingsEntity} AccountSettingsEntity
 * @typedef {import('@/types/settings.js').UpdateAccountSettingsPayload} UpdateAccountSettingsPayload
 */

/**
 * Получить настройки текущего пользователя.
 *
 * @returns {Promise<{ settings: AccountSettingsEntity, envelope: unknown }>}
 */
export async function getMySettings() {
  try {
    const { data } = await http.get('/settings/me')
    const settings = assertOkData(data)
    return { settings, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Сохранить настройки текущего пользователя.
 *
 * @param {UpdateAccountSettingsPayload} payload
 * @returns {Promise<{ settings: AccountSettingsEntity, envelope: unknown }>}
 */
export async function updateMySettings(payload) {
  try {
    const { data } = await http.patch('/settings/me', payload)
    const settings = assertOkData(data)
    return { settings, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}
