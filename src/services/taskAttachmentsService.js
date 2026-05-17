import { assertOkData } from '@/api/apiEnvelope.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/tasks.js').TaskAttachment} TaskAttachment
 */

/**
 * Загружает файл как вложение к задаче/черновику.
 *
 * @param {number | string} taskId
 * @param {File} file
 * @returns {Promise<TaskAttachment>}
 */
export async function uploadTaskAttachment(taskId, file) {
  try {
    const fd = new FormData()
    fd.append('file', file)
    const { data } = await http.post(`/tasks/${String(taskId)}/files`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return assertOkData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Удаляет вложение задачи/черновика.
 *
 * @param {number | string} taskId
 * @param {number | string} attachmentId
 */
export async function deleteTaskAttachment(taskId, attachmentId) {
  try {
    await http.delete(`/tasks/${String(taskId)}/files/${String(attachmentId)}`)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}
