import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'
import * as tasksService from '@/services/tasksService.js'
import { useAssignableUsersStore } from '@/stores/assignableUsers.js'
import { useAuthStore } from '@/stores/auth.js'

/**
 * Загрузка одного черновика для страницы просмотра, публикация и удаление.
 */
export function useDraftTaskDetails() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const assignableUsers = useAssignableUsersStore()
  const { users } = storeToRefs(assignableUsers)

  /** @type {import('vue').Ref<import('@/types/tasks.js').TaskDraftEntity | null>} */
  const draft = ref(null)
  const loading = ref(false)
  const error = ref('')
  const submittingDraftId = ref(null)
  const deletingDraftId = ref(null)

  const draftId = computed(() => {
    const n = Number(route.params.id)
    return Number.isFinite(n) && n > 0 ? n : null
  })

  const task = computed(() => {
    const d = draft.value
    if (!d) return null
    const assignee = users.value.find((u) => u.id === d.assigneeId) || null
    return { ...d, assignee }
  })

  async function loadTask() {
    const id = draftId.value
    if (!id) {
      error.value = 'Некорректный идентификатор черновика.'
      draft.value = null
      return
    }
    loading.value = true
    error.value = ''
    try {
      await assignableUsers.load()
      const found = await tasksService.findDraftTaskById(id)
      if (!found) {
        throw new ApiError('Черновик не найден.', 'TASK_NOT_FOUND')
      }
      let attachments = found.attachments || []
      try {
        attachments = await taskAttachmentsApi.list(found.id)
      } catch {
        // вложения не обязательны для просмотра
      }
      draft.value = { ...found, attachments }
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить черновик', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        error.value = e.message
        toast.error({
          title: 'Не удалось загрузить черновик',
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
        await router.replace({ name: 'TasksDrafts' })
      }
      draft.value = null
    } finally {
      loading.value = false
    }
  }

  async function publishDraft() {
    const id = draftId.value
    if (!id) return false
    submittingDraftId.value = id
    try {
      const { envelope } = await tasksService.updateDraft(id, { publish: true })
      toast.success({
        title: 'Черновик опубликован',
        body: 'Задача перенесена в отправленные.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await router.push({ name: 'TasksSent' })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось опубликовать черновик', 'UNKNOWN')
      toast.error({
        title: 'Не удалось опубликовать черновик',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      submittingDraftId.value = null
    }
  }

  async function deleteDraft() {
    const id = draftId.value
    if (!id) return false
    deletingDraftId.value = id
    try {
      const data = await tasksService.deleteTask(id)
      toast.success({
        title: 'Черновик удалён',
        body: 'Черновик удалён без возможности восстановления.',
        detail: import.meta.env.DEV ? JSON.stringify(data, null, 2) : '',
      })
      await router.replace({ name: 'TasksDrafts' })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось удалить черновик', 'UNKNOWN')
      toast.error({
        title: 'Не удалось удалить черновик',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      deletingDraftId.value = null
    }
  }

  const draftActionBusy = computed(
    () => submittingDraftId.value !== null || deletingDraftId.value !== null,
  )

  onMounted(() => {
    void loadTask()
  })

  return {
    task,
    loading,
    error,
    loadTask,
    publishDraft,
    deleteDraft,
    submittingDraftId,
    deletingDraftId,
    draftActionBusy,
  }
}
