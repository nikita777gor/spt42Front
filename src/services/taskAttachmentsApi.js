import { assertOkData } from '@/api/apiEnvelope.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/tasks.js').TaskAttachment} TaskAttachment
 */

/**
 * Загружает вложения к задаче/черновику.
 * Backend: POST /tasks/:id/attachments, поле FormData: files (множественное).
 *
 * @param {number | string} taskId
 * @param {File[]} files
 * @returns {Promise<TaskAttachment[]>}
 */
export async function upload(taskId, files) {
  try {
    const fd = new FormData()
    for (const file of files) {
      fd.append('files', file)
    }
    const { data } = await http.post(`/tasks/${String(taskId)}/attachments`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return assertOkData(data).map(normalizeAttachmentDto)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Список вложений задачи/черновика.
 *
 * @param {number | string} taskId
 * @returns {Promise<TaskAttachment[]>}
 */
export async function list(taskId) {
  try {
    const { data } = await http.get(`/tasks/${String(taskId)}/attachments`)
    return assertOkData(data).map(normalizeAttachmentDto)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Число вложений (для списков без загрузки карточек файлов в состояние).
 *
 * @param {number | string} taskId
 * @returns {Promise<number>}
 */
export async function countByTaskId(taskId) {
  const items = await list(taskId)
  return items.length
}

/**
 * Удаляет вложение.
 *
 * @param {number | string} taskId
 * @param {number | string} attachmentId
 */
export async function remove(taskId, attachmentId) {
  try {
    await http.delete(`/tasks/${String(taskId)}/attachments/${String(attachmentId)}`)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Скачивает вложение в браузере (blob + save).
 *
 * @param {number | string} taskId
 * @param {number | string} attachmentId
 * @param {string} fileName
 */
export async function download(taskId, attachmentId, fileName) {
  try {
    const response = await http.get(
      `/tasks/${String(taskId)}/attachments/${String(attachmentId)}/download`,
      { responseType: 'blob' },
    )
    const blob = response.data
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName || 'attachment'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Приводит AttachmentDto backend к фронтовому TaskAttachment.
 *
 * @param {any} dto
 * @returns {TaskAttachment}
 */
function normalizeAttachmentDto(dto) {
  return {
    id: dto.id,
    taskId: dto.taskId,
    uploadedByUserId: dto.uploadedByUserId,
    originalName: dto.originalName,
    mimeType: dto.mimeType,
    size: dto.size,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}
