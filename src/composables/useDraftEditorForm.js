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
import { toDateTimeLocalInput } from '@/utils/toDateTimeLocalInput.js'

export function useDraftEditorForm() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()
  const assignableUsers = useAssignableUsersStore()
  const { users, loading: usersLoading, error: usersLoadError } = storeToRefs(assignableUsers)
  const attachments = useTaskAttachments()

  const draftId = computed(() => Number(route.params.id))
  const loadingDraft = ref(true)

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

  /** @type {import('vue').Ref<'save' | 'publish' | null>} */
  const submitMode = ref(null)
  const submitting = computed(() => submitMode.value !== null)
  const isSaving = computed(() => submitMode.value === 'save')
  const isPublishing = computed(() => submitMode.value === 'publish')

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
    const payload = {
      assigneeId: Number(form.assigneeId),
      title: form.title.trim(),
      description: form.description.trim(),
      priority: Number(form.priority),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      status: 'PENDING',
    }
    return payload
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
      case 'TASK_DRAFT_STATUS_INVALID':
        fieldErrors.title = fieldErrors.title || 'Для черновика допустим только статус "В ожидании"'
        break
      default:
        break
    }
  }

  async function loadUsers() {
    await assignableUsers.load({ force: true })
  }

  async function loadDraft() {
    loadingDraft.value = true
    try {
      const draft = await tasksService.findDraftTaskById(draftId.value)
      if (!draft) {
        toast.error({ title: 'Черновик не найден', body: 'Возможно он уже опубликован или удалён.' })
        await router.replace({ name: 'TasksDrafts' })
        return
      }

      if (draft.isSent) {
        toast.info({ title: 'Черновик уже опубликован', body: 'Редактирование недоступно.' })
        await router.replace({ name: 'TasksSent' })
        return
      }

      form.assigneeId = String(draft.assigneeId)
      form.title = draft.title || ''
      form.description = draft.description || ''
      form.priority = Number.isFinite(draft.priority) ? draft.priority : 5
      form.deadline = draft.deadline ? toDateTimeLocalInput(draft.deadline) : ''
      await attachments.refreshFromServer(draft.id)
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить черновик', 'UNKNOWN')
      toast.error({
        title: 'Не удалось загрузить черновик',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })
      await router.replace({ name: 'TasksDrafts' })
    } finally {
      loadingDraft.value = false
    }
  }

  /**
   * @param {'save' | 'publish'} mode
   */
  async function submit(mode) {
    if (!validateClient()) return false
    submitMode.value = mode
    try {
      const payload = buildPayload()
      if (mode === 'publish') payload.publish = true

      const { envelope } = await tasksService.updateDraft(draftId.value, payload)
      const synced = await attachments.sync(draftId.value)
      if (!synced) return false
      toast.success({
        title: mode === 'publish' ? 'Черновик опубликован' : 'Изменения сохранены',
        body: mode === 'publish' ? 'Задача отправлена исполнителю.' : 'Черновик обновлён.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })

      await router.push({ name: mode === 'publish' ? 'TasksSent' : 'TasksDrafts' })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось обновить черновик', 'UNKNOWN')
      toast.error({
        title: mode === 'publish' ? 'Не удалось опубликовать' : 'Не удалось сохранить',
        body: e.message,
        detail: buildDevApiErrorDetail(e),
      })

      if (e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING') {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
        return false
      }

      if (e.code === 'TASK_DRAFT_ALREADY_PUBLISHED') {
        await router.push({ name: 'TasksSent' })
        return false
      }

      if (e.code === 'TASK_DRAFT_EDIT_FORBIDDEN' || e.code === 'TASK_NOT_FOUND') {
        await router.push({ name: 'TasksDrafts' })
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

  async function saveChanges() {
    return submit('save')
  }

  async function publishDraft() {
    return submit('publish')
  }

  onMounted(async () => {
    await Promise.all([assignableUsers.load(), loadDraft()])
  })

  return {
    form,
    fieldErrors,
    assigneeOptions,
    usersLoading,
    usersLoadError,
    loadingDraft,
    submitting,
    isSaving,
    isPublishing,
    clearFieldError,
    loadUsers,
    saveChanges,
    publishDraft,
    validateBeforeConfirm,
    attachmentItems: attachments.items,
    attachmentsSyncing: attachments.syncing,
    downloadingAttachmentId: attachments.downloadingId,
    addAttachments: attachments.addFiles,
    removeAttachment: attachments.removeItem,
    downloadAttachment: attachments.downloadItem,
  }
}
