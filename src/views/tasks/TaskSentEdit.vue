<script setup>
import { ref } from 'vue'

import UiFormActionsBar from '@/components/ui/UiFormActionsBar.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiFormField from '@/components/ui/UiFormField.vue'
import UiFormSection from '@/components/ui/UiFormSection.vue'
import UiTaskAttachmentsField from '@/components/ui/UiTaskAttachmentsField.vue'
import UiFormTextarea from '@/components/ui/UiFormTextarea.vue'
import UiFormTextInput from '@/components/ui/UiFormTextInput.vue'
import UiFormWorkPanel from '@/components/ui/UiFormWorkPanel.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiRoundedSelect from '@/components/ui/UiRoundedSelect.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import { useSentTaskEditorForm } from '@/composables/useSentTaskEditorForm.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const {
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
  attachmentItems,
  attachmentsSyncing,
  downloadingAttachmentId,
  addAttachments,
  removeAttachment,
  downloadAttachment,
} = useSentTaskEditorForm()

const confirmOpen = ref(false)

function openConfirm() {
  if (submitting.value) return
  if (!validateBeforeConfirm()) return
  confirmOpen.value = true
}

async function onConfirmSave() {
  const ok = await saveChanges()
  if (ok) {
    confirmOpen.value = false
  }
}
</script>

<template>
  <TaskPageShell
    title="Редактирование задачи"
    description="Обновите параметры, содержание и вложения. Изменения увидит исполнитель после сохранения."
  >
    <section v-if="loadingTask" class="grid gap-4" aria-label="Загрузка задачи">
      <div class="skeleton h-28 rounded-2xl" />
      <div class="skeleton h-44 rounded-2xl" />
      <div class="skeleton h-28 rounded-2xl" />
    </section>

    <UiFormWorkPanel v-else @submit="openConfirm">
      <UiFormSection title="Параметры" description="Исполнитель, приоритет и срок задачи.">
        <UiInlineAlert v-if="usersLoadError" class="w-full shrink-0" variant="warning">
          {{ usersLoadError }}
          <template #actions>
            <button type="button" class="btn btn-ghost btn-sm" @click="loadUsers">Повторить</button>
          </template>
        </UiInlineAlert>

        <div class="grid w-full min-w-0 grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 xl:items-start">
          <UiFormField
            v-slot="{ id }"
            class="min-w-0 sm:col-span-2 xl:col-span-1"
            label="Исполнитель"
            :error="fieldErrors.assigneeId"
          >
            <div v-if="usersLoading" class="skeleton h-10 w-full rounded-full" />
            <UiRoundedSelect
              v-else
              :field-id="id"
              v-model="form.assigneeId"
              aria-label="Исполнитель задачи"
              wrapper-class="w-full max-w-none"
              :options="assigneeOptions"
              @update:model-value="clearFieldError('assigneeId')"
            />
          </UiFormField>

          <UiFormField v-slot="{ id }" class="min-w-0" label="Приоритет (0–10)" :error="fieldErrors.priority">
            <UiFormTextInput
              :id="id"
              v-model="form.priority"
              type="number"
              variant="pill"
              :min="0"
              :max="10"
              :step="1"
              aria-label="Приоритет задачи от 0 до 10"
              @input="clearFieldError('priority')"
            />
          </UiFormField>

          <UiFormField v-slot="{ id }" class="min-w-0" label="Срок (необязательно)" :error="fieldErrors.deadline">
            <UiFormTextInput
              :id="id"
              v-model="form.deadline"
              type="datetime-local"
              variant="pill"
              aria-label="Срок выполнения задачи"
              @input="clearFieldError('deadline')"
            />
          </UiFormField>
        </div>
      </UiFormSection>

      <UiFormSection title="Содержание задачи" description="Заголовок и описание." density="compact">
        <UiFormField v-slot="{ id }" label="Заголовок" :error="fieldErrors.title">
          <UiFormTextInput
            :id="id"
            v-model="form.title"
            type="text"
            variant="block"
            autocomplete="off"
            placeholder="Кратко, по сути"
            aria-label="Заголовок задачи"
            @input="clearFieldError('title')"
          />
        </UiFormField>

        <UiFormField v-slot="{ id }" label="Описание" :error="fieldErrors.description">
          <UiFormTextarea
            :id="id"
            v-model="form.description"
            placeholder="Контекст, ожидаемый результат, ссылки…"
            aria-label="Описание задачи"
            @input="clearFieldError('description')"
          />
        </UiFormField>

        <UiTaskAttachmentsField
          :items="attachmentItems"
          :syncing="attachmentsSyncing"
          :downloading-id="downloadingAttachmentId"
          @add="addAttachments"
          @remove="removeAttachment"
          @download="downloadAttachment"
        />
      </UiFormSection>

      <template #footer>
        <UiFormActionsBar>
          <div class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
            <UiSubmitButton
              type="submit"
              variant="primary"
              class="w-full sm:w-auto sm:min-w-[12rem]"
              :loading="isSaving"
              :disabled="submitting || usersLoading || Boolean(usersLoadError)"
            >
              Сохранить изменения
            </UiSubmitButton>
          </div>
        </UiFormActionsBar>
      </template>
    </UiFormWorkPanel>

    <UiConfirmModal
      v-model="confirmOpen"
      title="Сохранить изменения?"
      description="Данные задачи и список вложений будут обновлены на сервере."
      confirm-text="Сохранить"
      cancel-text="Отмена"
      :loading="submitting"
      @confirm="onConfirmSave"
    />
  </TaskPageShell>
</template>
