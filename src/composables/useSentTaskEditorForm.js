import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useTaskAttachments } from '@/composables/useTaskAttachments.js'
import { useToast } from '@/composables/useToast.js'
import * as tasksService from '@/services/tasksService.js'
import { useAssignableUsersStore } from '@/stores/assignableUsers.js'
import { useAuthStore } from '@/stores/auth.js'
import { formatUserOptionLabel } from '@/utils/formatUserOptionLabel.js'
import { isSentTaskEditable } from '@/utils/sentTaskEditability.js'
import { toDateTimeLocalInput } from '@/utils/toDateTimeLocalInput.js'

/**
 * Форма редактирования опубликованной задачи (PATCH /tasks/:id).
 */
export function useSentTaskEditorForm() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const assignableUsers = useAssignableUsersStore()
  const { users, loading: usersLoading, error: usersLoadError } = storeToRefs(assignableUsers)
  const attachments = useTaskAttachments()

  const taskId = computed(() => Number(route.params.id))
  const loadingTask = ref(true)

  const form = reactive({
    assigneeId: '',
    priority: 5,
    deadline: '',
    title: '',
    description: '',
  })

  const fieldErrors = reactive({
    assigneeId: '',
    priority: '',
    deadline: '',
    title: '',
    description: '',
  })

  const submitMode = ref(null)
  const submitting = computed(() => submitMode.value !== null)
  const isSaving = computed(() => submitMode.value === 'save')

  const assigneeOptions = computed(() => [
    { value: '', label: 'Выберите исполнителя' },
    ...users.value.map((u) => ({
      value: String(u.id),
      label: formatUserOptionLabel(u),
    })),
  ])

  function clearFieldErrors() {
    fieldErrors.assigneeId = ''
    fieldErrors.priority = ''
    fieldErrors.deadline = ''
    fieldErrors.title = ''
    fieldErrors.description = ''
  }

  /**
   * @param {'assigneeId' | 'priority' | 'deadline' | 'title' | 'description'} key
   */
  function clearFieldError(key) {
    fieldErrors[key] = ''
  }

  function validateClient() {
    clearFieldErrors()
    let valid = true

    if (!form.assigneeId) {
      fieldErrors.assigneeId = 'Выберите исполнителя'
      valid = false
    } else {
      const id = Number(form.assigneeId)
      if (!Number.isInteger(id) || id <= 0) {
        fieldErrors.assigneeId = 'Некорректный исполнитель'
        valid = false
      }
    }

    if (!form.title.trim()) {
      fieldErrors.title = 'Введите заголовок'
      valid = false
    }

    if (!form.description.trim()) {
      fieldErrors.description = 'Введите описание задачи'
      valid = false
    }

    const pr = Number(form.priority)
    if (!Number.isInteger(pr) || pr < 0 || pr > 10) {
      fieldErrors.priority = 'Приоритет — целое число от 0 до 10'
      valid = false
    }

    if (form.deadline) {
      const d = new Date(form.deadline)
      if (Number.isNaN(d.getTime())) {
        fieldErrors.deadline = 'Укажите корректную дату и время'
        valid = false
      }
    }

    return valid
  }

  function validateBeforeConfirm() {
    return validateClient()
  }

  function buildPayload() {
    return {
      assigneeId: Number(form.assigneeId),
      title: form.title.trim(),
      description: form.description.trim(),
      priority: Number(form.priority),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
    }
  }

  /**
   * @param {ApiError} err
   */
  function applyApiFieldErrors(err) {
    switch (err.code) {
      case 'TASK_TITLE_INVALID':
        fieldErrors.title = 'Некорректный заголовок'
        break
      case 'TASK_DESCRIPTION_INVALID':
        fieldErrors.description = 'Некорректное описание'
        break
      case 'TASK_PRIORITY_INVALID':
        fieldErrors.priority = 'Приоритет должен быть от 0 до 10'
        break
      case 'TASK_DEADLINE_INVALID':
        fieldErrors.deadline = 'Некорректный срок выполнения'
        break
      case 'ASSIGNEE_NOT_FOUND':
        fieldErrors.assigneeId = 'Исполнитель не найден. Обновите список и выберите снова.'
        break
      default:
        break
    }
  }

  async function loadUsers() {
    await assignableUsers.load({ force: true })
  }

  async function loadTask() {
    loadingTask.value = true
    try {
      if (!Number.isFinite(taskId.value) || taskId.value <= 0) {
        toast.error({ title: 'Некорректная ссылка', body: 'Не удалось определить задачу.' })
        await router.replace({ name: 'TasksSent' })
        return
      }

      let task = await tasksService.findCreatedTaskById(taskId.value)

      if (!task) {
        const draft = await tasksService.findDraftTaskById(taskId.value)
        if (draft && !draft.isSent) {
          toast.info({ title: 'Это черновик', body: 'Откроем страницу редактирования черновика.' })
          await router.replace({ name: 'TaskDraftEdit', params: { id: String(draft.id) } })
          return
        }
        toast.error({
          title: 'Задача не найдена',
          body: 'Нет такой задачи среди отправленных. Откройте её из списка «Отправленные».',
        })
        await router.replace({ name: 'TasksSent' })
        return
      }

      if (!isSentTaskEditable(task.status)) {
        toast.info({
          title: 'Редактирование недоступно',
          body: 'Изменить можно только задачу в статусе «В ожидании».',
        })
        await router.replace({ name: 'TaskSentDetails', params: { id: String(task.id) } })
        return
      }

      form.assigneeId = String(task.assigneeId)
      form.title = task.title || ''
      form.description = task.description || ''
      form.priority = Number.isFinite(task.priority) ? task.priority : 5
      form.deadline = task.deadline ? toDateTimeLocalInput(task.deadline) : ''
      await attachments.refreshFromServer(task.id)
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить задачу', 'UNKNOWN')
      toast.error({
        title: 'Не удалось загрузить задачу',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      await router.replace({ name: 'TasksSent' })
    } finally {
      loadingTask.value = false
    }
  }

  async function saveChanges() {
    if (!validateClient()) return false
    submitMode.value = 'save'
    try {
      const payload = buildPayload()
      const { envelope } = await tasksService.updateTask(taskId.value, payload)
      const synced = await attachments.sync(taskId.value)
      if (!synced) return false
      toast.success({
        title: 'Изменения сохранены',
        body: 'Задача обновлена.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      await router.push({ name: 'TasksSent' })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось сохранить задачу', 'UNKNOWN')
      toast.error({
        title: 'Не удалось сохранить',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })

      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
        return false
      }

      if (e.code === 'TASK_NOT_FOUND' || e.code === 'TASK_EDIT_FORBIDDEN' || e.code === 'TASK_UPDATE_FORBIDDEN') {
        await router.push({ name: 'TasksSent' })
        return false
      }

      if (e.code === 'ASSIGNEE_NOT_FOUND') {
        await loadUsers()
      }
      applyApiFieldErrors(e)
      return false
    } finally {
      submitMode.value = null
    }
  }

  onMounted(async () => {
    await Promise.all([assignableUsers.load(), loadTask()])
  })

  return {
    form,
    fieldErrors,
    assigneeOptions,
    usersLoading,
    usersLoadError,
    loadingTask,
    submitting,
    isSaving,
    clearFieldError,
    loadUsers,
    saveChanges,
    validateBeforeConfirm,
    attachmentItems: attachments.items,
    attachmentsSyncing: attachments.syncing,
    downloadingAttachmentId: attachments.downloadingId,
    addAttachments: attachments.addFiles,
    removeAttachment: attachments.removeItem,
    downloadAttachment: attachments.downloadItem,
  }
}
