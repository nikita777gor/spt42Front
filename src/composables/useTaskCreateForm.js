import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useTaskAttachments } from '@/composables/useTaskAttachments.js'
import { useToast } from '@/composables/useToast.js'
import { useAssignableUsersStore } from '@/stores/assignableUsers.js'
import { useAuthStore } from '@/stores/auth.js'
import * as tasksService from '@/services/tasksService.js'
import { formatUserOptionLabel } from '@/utils/formatUserOptionLabel.js'

/**
 * Форма создания задачи: загрузка исполнителей, валидация, отправка, обработка кодов API.
 * Представление остаётся тонким; бизнес-логику можно покрыть тестами отдельно от UI.
 */
export function useTaskCreateForm() {
  const router = useRouter()
  const auth = useAuthStore()
  const toast = useToast()
  const assignableUsers = useAssignableUsersStore()
  const { users, loading: usersLoading, error: usersLoadError } = storeToRefs(assignableUsers)
  const attachments = useTaskAttachments()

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

  /** @type {import('vue').Ref<'task' | 'draft' | null>} */
  const submitMode = ref(null)
  const submitting = computed(() => submitMode.value !== null)
  const isSubmittingTask = computed(() => submitMode.value === 'task')
  const isSavingDraft = computed(() => submitMode.value === 'draft')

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

    const title = form.title.trim()
    if (!title) {
      fieldErrors.title = 'Введите заголовок'
      valid = false
    }

    const description = form.description.trim()
    if (!description) {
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

  /**
   * @returns {import('@/types/tasks.js').CreateTaskPayload}
   */
  function buildPayload() {
    const assigneeId = Number(form.assigneeId)
    /** @type {import('@/types/tasks.js').CreateTaskPayload} */
    const payload = {
      assigneeId,
      title: form.title.trim(),
      description: form.description.trim(),
      priority: Number(form.priority),
    }

    if (form.deadline) {
      const d = new Date(form.deadline)
      if (!Number.isNaN(d.getTime())) {
        payload.deadline = d.toISOString()
      }
    }

    return payload
  }

  /**
   * @returns {import('@/types/tasks.js').CreateTaskPayload}
   */
  function buildDraftPayload() {
    return buildPayload()
  }

  /**
   * @param {ApiError} err
   */
  function applyApiFieldErrors(err) {
    switch (err.code) {
      case 'TASK_REQUIRED_FIELDS_MISSING':
        fieldErrors.title = fieldErrors.title || 'Проверьте заголовок и описание'
        fieldErrors.description = fieldErrors.description || 'Проверьте заголовок и описание'
        fieldErrors.assigneeId = fieldErrors.assigneeId || 'Проверьте исполнителя'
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
      case 'TASK_DRAFT_STATUS_INVALID':
        fieldErrors.title = fieldErrors.title || 'Черновик можно сохранить только в статусе "В ожидании"'
        break
      default:
        break
    }
  }

  function loadUsers() {
    return assignableUsers.load({ force: true })
  }

  /**
   * @param {'task' | 'draft'} mode
   */
  async function send(mode) {
    if (!validateClient()) return

    submitMode.value = mode

    try {
      const result =
        mode === 'draft'
          ? await tasksService.createTaskDraft(buildDraftPayload())
          : await tasksService.createTask(buildPayload())
      await attachments.sync(result.task.id)

      toast.success({
        title: mode === 'draft' ? 'Черновик сохранён' : 'Задача создана',
        body: mode === 'draft' ? 'Черновик доступен во вкладке «Черновики».' : 'Назначена исполнителю.',
        detail: import.meta.env.DEV ? JSON.stringify(result.envelope, null, 2) : '',
      })
      await router.push({ name: mode === 'draft' ? 'TasksDrafts' : 'TasksSent' })
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось создать задачу', 'UNKNOWN')
      toast.error({
        title: mode === 'draft' ? 'Не удалось сохранить черновик' : 'Не удалось создать задачу',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })

      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
        return
      }

      if (e.code === 'ASSIGNEE_NOT_FOUND') {
        await loadUsers()
      }

      applyApiFieldErrors(e)
    } finally {
      submitMode.value = null
    }
  }

  async function submitTask() {
    await send('task')
  }

  async function saveDraft() {
    await send('draft')
  }

  onMounted(() => {
    void assignableUsers.load()
  })

  return {
    form,
    fieldErrors,
    users,
    usersLoading,
    usersLoadError,
    submitting,
    assigneeOptions,
    loadUsers,
    submitTask,
    saveDraft,
    clearFieldError,
    isSubmittingTask,
    isSavingDraft,
    validateBeforeConfirm,
    attachmentItems: attachments.items,
    attachmentsSyncing: attachments.syncing,
    downloadingAttachmentId: attachments.downloadingId,
    addAttachments: attachments.addFiles,
    removeAttachment: attachments.removeItem,
    downloadAttachment: attachments.downloadItem,
  }
}
