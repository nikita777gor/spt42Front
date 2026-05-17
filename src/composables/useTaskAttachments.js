import { computed, ref } from 'vue'

import { ApiError } from '@/api/apiError.js'
import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { useToast } from '@/composables/useToast.js'
import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
const MAX_FILES_PER_UPLOAD = 10

/**
 * Управляет локальным списком файлов + синхронизацией с сервером.
 *
 * @param {{ initialAttachments?: import('@/types/tasks.js').TaskAttachment[] }} [opts]
 */
export function useTaskAttachments(opts = {}) {
  const toast = useToast()

  /** @type {import('vue').Ref<import('@/types/tasks.js').TaskAttachment[]>} */
  const existing = ref([...(opts.initialAttachments || [])])
  /** @type {import('vue').Ref<Array<{ tempId: string, file: File }>>} */
  const pending = ref([])
  /** @type {import('vue').Ref<Set<number>>} */
  const toDelete = ref(new Set())
  const syncing = ref(false)
  const downloadingId = ref(null)

  const items = computed(() => {
    const kept = existing.value
      .filter((a) => !toDelete.value.has(a.id))
      .map((a) => ({
        key: `existing-${a.id}`,
        id: a.id,
        taskId: a.taskId,
        fileName: a.originalName,
        size: a.size,
        contentType: a.mimeType,
        state: 'uploaded',
      }))
    const added = pending.value.map((p) => ({
      key: p.tempId,
      id: null,
      fileName: p.file.name,
      size: p.file.size,
      contentType: p.file.type,
      state: 'pending',
    }))
    return [...kept, ...added]
  })

  function setInitialAttachments(attachments) {
    existing.value = [...(attachments || [])]
    pending.value = []
    toDelete.value = new Set()
  }

  /**
   * @param {number} taskId
   */
  async function refreshFromServer(taskId) {
    if (!taskId) return
    try {
      existing.value = await taskAttachmentsApi.list(taskId)
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить вложения', 'UNKNOWN')
      toast.error({
        title: 'Не удалось загрузить вложения',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
    }
  }

  /**
   * @param {File[]} files
   */
  function addFiles(files) {
    const currentCount = pending.value.length
    const maxAllowed = Math.max(0, MAX_FILES_PER_UPLOAD - currentCount)
    const picked = files.slice(0, maxAllowed)
    if (files.length > picked.length) {
      toast.warning({
        title: 'Ограничение на количество',
        body: `За один запрос доступно до ${MAX_FILES_PER_UPLOAD} файлов.`,
      })
    }
    for (const file of picked) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.warning({
          title: 'Файл слишком большой',
          body: `${file.name} превышает 10MB.`,
        })
        continue
      }
      pending.value.push({
        tempId: `tmp-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        file,
      })
    }
  }

  /**
   * @param {{ id?: number | null, key: string }} item
   */
  function removeItem(item) {
    if (typeof item.id === 'number') {
      toDelete.value.add(item.id)
      return
    }
    pending.value = pending.value.filter((x) => x.tempId !== item.key)
  }

  /**
   * Синхронизирует изменения вложений после успешного create/update.
   * @param {number} taskId
   * @returns {Promise<boolean>}
   */
  async function sync(taskId) {
    if (!taskId) return true
    syncing.value = true
    try {
      for (const attachmentId of toDelete.value) {
        await taskAttachmentsApi.remove(taskId, attachmentId)
      }
      if (pending.value.length > 0) {
        const files = pending.value.map((p) => p.file)
        const uploaded = await taskAttachmentsApi.upload(taskId, files)
        existing.value.push(...uploaded)
      }
      toDelete.value = new Set()
      pending.value = []
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Ошибка вложений', 'UNKNOWN')
      toast.error({
        title: 'Не удалось синхронизировать вложения',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      return false
    } finally {
      syncing.value = false
    }
  }

  /**
   * @param {{ id?: number | null, taskId?: number | null, fileName?: string }} item
   */
  async function downloadItem(item) {
    if (!item?.id || !item?.taskId) return
    downloadingId.value = item.id
    try {
      await taskAttachmentsApi.download(item.taskId, item.id, item.fileName || 'attachment')
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось скачать файл', 'UNKNOWN')
      toast.error({
        title: 'Не удалось скачать вложение',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
    } finally {
      downloadingId.value = null
    }
  }

  return {
    items,
    syncing,
    downloadingId,
    addFiles,
    removeItem,
    downloadItem,
    sync,
    setInitialAttachments,
    refreshFromServer,
  }
}
