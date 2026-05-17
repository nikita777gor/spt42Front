import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'
import * as tasksService from '@/services/tasksService.js'
import { useAuthStore } from '@/stores/auth.js'

export function useSentTaskDetails() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()

  const task = ref(null)
  const loading = ref(false)
  const error = ref('')
  const deletingTaskId = ref(null)

  async function loadTask() {
    const id = Number(route.params.id)
    if (!Number.isFinite(id) || id <= 0) {
      error.value = 'Некорректный идентификатор задачи.'
      task.value = null
      return
    }
    loading.value = true
    error.value = ''
    try {
      const found = await tasksService.findCreatedTaskById(id)
      if (!found) {
        throw new ApiError('Задача не найдена среди ваших отправленных.', 'TASK_NOT_FOUND')
      }
      let attachments = found.attachments || []
      try {
        attachments = await taskAttachmentsApi.list(found.id)
      } catch {
        // Некритично для открытия карточки.
      }
      task.value = { ...found, attachments }
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить задачу', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        error.value = e.message
        toast.error({
          title: 'Не удалось загрузить задачу',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
        return
      }
      if (e.code === 'TASK_NOT_FOUND') {
        await router.replace({ name: 'TasksSent' })
      }
      task.value = null
    } finally {
      loading.value = false
    }
  }

  async function deleteSentTask() {
    const id = task.value?.id
    if (id == null) return false
    deletingTaskId.value = id
    try {
      const data = await tasksService.deleteTask(id)
      toast.success({
        title: 'Задача удалена',
        body: 'Задача удалена из списка отправленных.',
        detail: import.meta.env.DEV ? JSON.stringify(data, null, 2) : '',
      })
      await router.replace({ name: 'TasksSent' })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось удалить задачу', 'UNKNOWN')
      toast.error({
        title: 'Не удалось удалить задачу',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      deletingTaskId.value = null
    }
  }

  onMounted(() => {
    void loadTask()
  })

  return {
    task,
    loading,
    error,
    loadTask,
    deleteSentTask,
    deletingTaskId,
  }
}
