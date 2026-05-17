<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import UiTaskDetailNavLink from '@/components/ui/UiTaskDetailNavLink.vue'
import { useDraftTaskDetails } from '@/composables/useDraftTaskDetails.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const router = useRouter()
const {
  task,
  loading,
  error,
  publishDraft,
  deleteDraft,
  submittingDraftId,
  deletingDraftId,
  draftActionBusy,
} = useDraftTaskDetails()

const publishConfirmOpen = ref(false)
const deleteConfirmOpen = ref(false)

const publishConfirmDescription = computed(() =>
  task.value
    ? `Черновик «${task.value.title}» будет опубликован и появится в отправленных задачах.`
    : 'Черновик будет опубликован.',
)

const deleteConfirmDescription = computed(() =>
  task.value
    ? `Черновик «${task.value.title}» будет удалён без возможности восстановления.`
    : 'Черновик будет удалён без возможности восстановления.',
)

function onEditDraft() {
  if (!task.value) return
  void router.push({ name: 'TaskDraftEdit', params: { id: String(task.value.id) } })
}

async function onConfirmPublish() {
  const ok = await publishDraft()
  if (ok) publishConfirmOpen.value = false
}

async function onConfirmDelete() {
  const ok = await deleteDraft()
  if (ok) deleteConfirmOpen.value = false
}
</script>

<template>
  <TaskPageShell
    title="Черновик"
    description="Просмотр черновика до публикации: полный текст и вложения."
  >
    <div class="mb-5 flex items-center gap-3">
      <UiTaskDetailNavLink :to="{ name: 'TasksDrafts' }">К черновикам</UiTaskDetailNavLink>
    </div>

    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка черновика">
      <div class="skeleton h-28 rounded-2xl" />
      <div class="skeleton h-44 rounded-2xl" />
    </section>

    <section v-else-if="task" aria-label="Карточка черновика">
      <UiTaskCard
        expand-description
        :task="task"
        :assignee="task.assignee"
        :show-status="false"
        attachments-presentation="full"
      >
        <template #actions>
          <div class="mt-1 flex flex-wrap gap-2">
            <UiSubmitButton
              type="button"
              variant="outline"
              size="sm"
              :disabled="draftActionBusy"
              @click="onEditDraft"
            >
              Редактировать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="primary"
              size="sm"
              :loading="submittingDraftId === task.id"
              :disabled="draftActionBusy"
              @click="publishConfirmOpen = true"
            >
              Опубликовать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="danger"
              size="sm"
              :loading="deletingDraftId === task.id"
              :disabled="draftActionBusy"
              @click="deleteConfirmOpen = true"
            >
              Удалить
            </UiSubmitButton>
          </div>
        </template>
      </UiTaskCard>
    </section>

    <UiConfirmModal
      v-model="publishConfirmOpen"
      title="Опубликовать черновик?"
      :description="publishConfirmDescription"
      confirm-text="Опубликовать"
      cancel-text="Отмена"
      :loading="submittingDraftId !== null"
      @confirm="onConfirmPublish"
    />

    <UiConfirmModal
      v-model="deleteConfirmOpen"
      title="Удалить черновик?"
      :description="deleteConfirmDescription"
      confirm-text="Удалить"
      cancel-text="Отмена"
      confirm-variant="danger"
      :loading="deletingDraftId !== null"
      @confirm="onConfirmDelete"
    />
  </TaskPageShell>
</template>
