import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'

/**
 * @param {object} task
 * @returns {number | null} null — нужен отдельный запрос (старый бэкенд без `attachmentCount`).
 */
function pickServerAttachmentCount(task) {
  if (task == null) return null
  const v = task.attachmentCount
  if (v != null && v !== '' && Number.isFinite(Number(v))) {
    return Number(v)
  }
  if (Array.isArray(task.attachments)) {
    return task.attachments.length
  }
  return null
}

/**
 * Для списков: только число вложений и пустой `attachments`.
 * Если в DTO уже есть `attachmentCount` с бэкенда (агрегация одним запросом на страницу), лишних HTTP нет.
 *
 * @param {{ id: number }[]} list
 */
export async function enrichTasksWithAttachmentCountOnly(list) {
  return Promise.all(
    list.map(async (task) => {
      let count = pickServerAttachmentCount(task)
      if (count === null) {
        try {
          count = await taskAttachmentsApi.countByTaskId(task.id)
        } catch {
          count = 0
        }
      }
      return {
        ...task,
        attachments: [],
        attachmentCount: count,
      }
    }),
  )
}
