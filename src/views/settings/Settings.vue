<script setup>
import UiFormActionsBar from '@/components/ui/UiFormActionsBar.vue'
import UiFormField from '@/components/ui/UiFormField.vue'
import UiFormSection from '@/components/ui/UiFormSection.vue'
import UiFormSwitch from '@/components/ui/UiFormSwitch.vue'
import UiFormTextInput from '@/components/ui/UiFormTextInput.vue'
import UiFormWorkPanel from '@/components/ui/UiFormWorkPanel.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import { useAccountSettingsForm } from '@/composables/useAccountSettingsForm.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const { form, fieldErrors, loading, submitting, submitError, canSubmit, clearFieldError, saveSettings } = useAccountSettingsForm()

async function onSubmit() {
  await saveSettings()
}
</script>

<template>
  <TaskPageShell
    title="Настройки"
    description="Управляйте каналами уведомлений аккаунта: email и Telegram."
  >
    <section v-if="loading" class="grid gap-4" aria-label="Загрузка настроек">
      <div class="skeleton h-28 rounded-2xl" />
      <div class="skeleton h-28 rounded-2xl" />
    </section>

    <UiFormWorkPanel v-else @submit="onSubmit">
      <UiFormSection
        title="Email-уведомления"
        description="Включите канал и укажите адрес почты для получения уведомлений."
      >
        <UiFormSwitch
          v-model="form.emailEnabled"
          label="Отправлять уведомления на Email"
          description="При включении поле email становится обязательным."
          @update:model-value="clearFieldError('emailAddress')"
        />

        <UiFormField
          v-slot="{ id }"
          label="Email адрес"
          :error="fieldErrors.emailAddress"
        >
          <UiFormTextInput
            :id="id"
            v-model="form.emailAddress"
            type="email"
            variant="block"
            placeholder="name@example.com"
            autocomplete="email"
            :disabled="!form.emailEnabled"
            aria-label="Email для уведомлений"
            @input="clearFieldError('emailAddress')"
          />
        </UiFormField>
      </UiFormSection>

      <UiFormSection
        title="Telegram-уведомления"
        description="Включите канал и укажите username Telegram (с @ или без)."
      >
        <UiFormSwitch
          v-model="form.telegramEnabled"
          label="Отправлять уведомления в Telegram"
          description="При включении поле username становится обязательным."
          @update:model-value="clearFieldError('telegramUsername')"
        />

        <UiFormField
          v-slot="{ id }"
          label="Telegram username"
          :error="fieldErrors.telegramUsername"
        >
          <UiFormTextInput
            :id="id"
            v-model="form.telegramUsername"
            type="text"
            variant="block"
            placeholder="@username"
            autocomplete="off"
            :disabled="!form.telegramEnabled"
            aria-label="Telegram username для уведомлений"
            @input="clearFieldError('telegramUsername')"
          />
        </UiFormField>
      </UiFormSection>

      <template #footer>
        <UiFormActionsBar :error-message="submitError">
          <div class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
            <UiSubmitButton
              type="submit"
              variant="primary"
              class="w-full sm:w-auto sm:min-w-[12rem]"
              :loading="submitting"
              :disabled="!canSubmit"
            >
              Сохранить настройки
            </UiSubmitButton>
          </div>
        </UiFormActionsBar>
      </template>
    </UiFormWorkPanel>

    <UiInlineAlert
      v-if="!loading && !submitError && (fieldErrors.emailAddress || fieldErrors.telegramUsername)"
      class="mt-3"
      variant="warning"
    >
      Проверьте обязательные поля для включённых каналов уведомлений.
    </UiInlineAlert>
  </TaskPageShell>
</template>
