<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { DaisyButton } from '@/constants/daisyUi.js'
import { ApiError } from '@/api/apiError.js'
import { useAuthStore } from '@/stores/auth.js'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({
  login: '',
  password: '',
})

const fieldErrors = reactive({
  login: '',
  password: '',
})

const submitError = ref('')
const submitting = ref(false)

function clearFieldErrors() {
  fieldErrors.login = ''
  fieldErrors.password = ''
}

function onLoginInput() {
  if (fieldErrors.login) fieldErrors.login = ''
}

function onPasswordInput() {
  if (fieldErrors.password) fieldErrors.password = ''
}

function validate() {
  clearFieldErrors()
  submitError.value = ''

  const login = form.login.trim()
  const password = form.password.trim()
  let valid = true

  if (!login) {
    fieldErrors.login = 'Введите логин'
    valid = false
  }

  if (!password) {
    fieldErrors.password = 'Введите пароль'
    valid = false
  }

  return valid
}

async function onSubmit() {
  if (!validate()) return

  submitting.value = true
  submitError.value = ''

  try {
    await auth.login({
      login: form.login.trim(),
      password: form.password.trim(),
    })

    const raw = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const redirect = raw.startsWith('/') && !raw.startsWith('//') ? raw : ''
    await router.replace(redirect || { name: 'TasksAll' })
  } catch (err) {
    submitError.value = err instanceof ApiError ? err.message : 'Не удалось войти'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-dvh items-center justify-center bg-base-200 px-4 py-12">
    <div class="w-full max-w-md">
      <div class="mb-8 text-center">
        <div class="mx-auto mb-3 h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
        <h1 class="text-2xl font-semibold tracking-tight text-base-content">Вход</h1>
        <p class="mt-1 text-sm text-base-content/65">Внутренний кабинет преподавателя</p>
      </div>

      <form class="card border border-base-300/90 bg-base-100 shadow-md" novalidate @submit.prevent="onSubmit">
        <div class="card-body gap-5 p-6 sm:p-8">
          <fieldset class="fieldset gap-4" aria-label="Данные для входа">
            <label class="fieldset-label" for="login">Логин</label>
            <input
              id="login"
              v-model="form.login"
              name="login"
              type="text"
              autocomplete="username"
              class="input input-bordered w-full"
              :class="{ 'input-error': fieldErrors.login }"
              :aria-invalid="Boolean(fieldErrors.login)"
              :aria-describedby="fieldErrors.login ? 'login-error' : undefined"
              @input="onLoginInput"
            />
            <p v-if="fieldErrors.login" id="login-error" class="text-sm text-error" role="alert">
              {{ fieldErrors.login }}
            </p>

            <label class="fieldset-label" for="password">Пароль</label>
            <input
              id="password"
              v-model="form.password"
              name="password"
              type="password"
              autocomplete="current-password"
              class="input input-bordered w-full"
              :class="{ 'input-error': fieldErrors.password }"
              :aria-invalid="Boolean(fieldErrors.password)"
              :aria-describedby="fieldErrors.password ? 'password-error' : undefined"
              @input="onPasswordInput"
            />
            <p v-if="fieldErrors.password" id="password-error" class="text-sm text-error" role="alert">
              {{ fieldErrors.password }}
            </p>
          </fieldset>

          <div v-if="submitError" class="alert alert-soft border border-error/30 bg-error/10 text-error" role="alert">
            <span class="text-sm">{{ submitError }}</span>
          </div>

          <button type="submit" :class="[DaisyButton.primary, 'w-full']" :disabled="submitting">
            <span v-if="submitting" class="loading loading-spinner loading-sm" />
            {{ submitting ? 'Вход…' : 'Войти' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
