import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as settingsService from '@/services/settingsService.js'
import { useAuthStore } from '@/stores/auth.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function useAccountSettingsForm() {
  const route = useRoute()
  const router = useRouter()
  const toast = useToast()
  const auth = useAuthStore()

  const loading = ref(false)
  const submitting = ref(false)
  const submitError = ref('')

  const form = reactive({
    emailEnabled: false,
    emailAddress: '',
    telegramEnabled: false,
    telegramUsername: '',
  })

  const fieldErrors = reactive({
    emailAddress: '',
    telegramUsername: '',
  })

  function clearFieldError(field) {
    if (!Object.hasOwn(fieldErrors, field)) return
    fieldErrors[field] = ''
    submitError.value = ''
  }

  function applySettingsToForm(settings) {
    form.emailEnabled = settings?.notifications?.email?.enabled === true
    form.emailAddress = settings?.notifications?.email?.address || ''
    form.telegramEnabled = settings?.notifications?.telegram?.enabled === true
    form.telegramUsername = settings?.notifications?.telegram?.username || ''
    clearAllErrors()
  }

  function clearAllErrors() {
    fieldErrors.emailAddress = ''
    fieldErrors.telegramUsername = ''
    submitError.value = ''
  }

  function validate() {
    clearAllErrors()

    if (form.emailEnabled) {
      const email = String(form.emailAddress || '').trim()
      if (!email) {
        fieldErrors.emailAddress = 'Укажите email для включённого канала.'
      } else if (!EMAIL_RE.test(email)) {
        fieldErrors.emailAddress = 'Введите корректный email.'
      }
    }

    if (form.telegramEnabled) {
      const username = String(form.telegramUsername || '').trim().replace(/^@/, '')
      if (!username) {
        fieldErrors.telegramUsername = 'Укажите Telegram username для включённого канала.'
      }
    }

    return !fieldErrors.emailAddress && !fieldErrors.telegramUsername
  }

  function buildPayload() {
    return {
      notifications: {
        email: {
          enabled: form.emailEnabled,
          address: form.emailEnabled ? String(form.emailAddress || '').trim() : null,
        },
        telegram: {
          enabled: form.telegramEnabled,
          username: form.telegramEnabled ? String(form.telegramUsername || '').trim() : null,
        },
      },
    }
  }

  async function loadSettings() {
    loading.value = true
    submitError.value = ''
    try {
      const { settings } = await settingsService.getMySettings()
      applySettingsToForm(settings)
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось загрузить настройки', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        submitError.value = e.message
        toast.error({
          title: 'Не удалось загрузить настройки',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
    } finally {
      loading.value = false
    }
  }

  async function saveSettings() {
    if (submitting.value) return false
    if (!validate()) return false

    submitting.value = true
    submitError.value = ''
    try {
      const { settings, envelope } = await settingsService.updateMySettings(buildPayload())
      applySettingsToForm(settings)
      toast.success({
        title: 'Настройки сохранены',
        body: 'Параметры уведомлений обновлены.',
        detail: import.meta.env.DEV ? JSON.stringify(envelope, null, 2) : '',
      })
      return true
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError('Не удалось сохранить настройки', 'UNKNOWN')
      const isAuthError = e.code === 'AUTH_TOKEN_INVALID' || e.code === 'AUTH_TOKEN_MISSING'
      if (!isAuthError) {
        submitError.value = e.message
        toast.error({
          title: 'Не удалось сохранить настройки',
          body: e.message,
          detail: buildDevApiErrorDetail(e),
        })
      }
      if (isAuthError) {
        await auth.logout()
        await router.push({ name: 'Login', query: { redirect: route.fullPath } })
      }
      return false
    } finally {
      submitting.value = false
    }
  }

  onMounted(() => {
    void loadSettings()
  })

  return {
    form,
    fieldErrors,
    loading,
    submitting,
    submitError,
    canSubmit: computed(() => !submitting.value && !loading.value),
    clearFieldError,
    loadSettings,
    saveSettings,
  }
}
