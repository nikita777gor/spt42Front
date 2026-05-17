import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'
import * as tasksService from '@/services/tasksService.js'
import { useAuthStore } from '@/stores/auth.js'

export function useInboxTaskDetails() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()

  const task = ref(null)
  const loading = ref(false)
  const error = ref('')
  /** @type {import('vue').Ref<number | null>} */
  const statusActionTaskId = ref(null)

  const taskId = computed(() => {
    const value = Number(route.params.id)
    return Number.isFinite(value) && value > 0 ? value : null
  })

  /**
   * @param {{ silent?: boolean }} [options]
   */
  async function loadTask(options = {}) {
    const silent = options.silent === true
    const id = taskId.value
    if (!id) {
      error.value = 'Некорректный идентификатор задачи.'
      task.value = null
      return
    }
    if (!silent) {
      loading.value = true
      error.value = ''
    }
    try {
      const found = await tasksService.findInboxTaskById(id)
      if (!found) {
        throw new ApiError('Задача не найдена среди ваших входящих.', 'TASK_NOT_FOUND')
      }

      let attachments = found.attachments || []
      try {
        attachments = await taskAttachmentsApi.list(found.id)
      } catch {
        // Вложения не критичны для отображения карточки.
      }
      task.value = { ...found, attachments }
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить задачу', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!silent && !isAuthError) {
        error.value = e.message
        toast.error({
          title: 'Не удалось загрузить задачу',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      } else if (!silent && isAuthError) {
        error.value = ''
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
        return
      }
      if (e.code === 'TASK_NOT_FOUND') {
        await router.replace({ name: 'TasksAll' })
      }
      if (!silent) {
        task.value = null
      }
    } finally {
      if (!silent) {
        loading.value = false
      }
    }
  }

  /**
   * @param {import('@/types/tasks.js').TaskStatus} nextStatus
   * @returns {Promise<boolean>}
   */
  async function changeInboxTaskStatus(nextStatus) {
    if (!task.value) return false
    statusActionTaskId.value = task.value.id
    try {
      const { envelope } = await tasksService.updateTaskStatus(task.value.id, { status: nextStatus })
      toast.success({
        title: 'Статус обновлён',
        body: 'Задача обновлена.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await loadTask({ silent: true })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось изменить статус задачи', 'UNKNOWN')
      toast.error({
        title: 'Не удалось изменить статус',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      if (
        e.code === 'TASK_NOT_FOUND' ||
        e.code === 'TASK_STATUS_CHANGE_FORBIDDEN' ||
        e.code === 'TASK_STATUS_CHANGE_FOR_DRAFT_FORBIDDEN' ||
        e.code === 'TASK_STATUS_INVALID'
      ) {
        await loadTask({ silent: true })
      }
      return false
    } finally {
      statusActionTaskId.value = null
    }
  }

  onMounted(() => {
    void loadTask()
  })

  return {
    task,
    loading,
    error,
    statusActionTaskId,
    loadTask,
    changeInboxTaskStatus,
  }
}
