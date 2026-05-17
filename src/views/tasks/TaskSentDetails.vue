<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import UiTaskDetailNavLink from '@/components/ui/UiTaskDetailNavLink.vue'
import { useSentTaskDetails } from '@/composables/useSentTaskDetails.js'
import { isSentTaskEditable } from '@/utils/sentTaskEditability.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const router = useRouter()
const { task, loading, error, deleteSentTask, deletingTaskId } = useSentTaskDetails()

const deleteConfirmOpen = ref(false)

const deleteConfirmDescription = computed(() =>
  task.value
    ? `Задача «${task.value.title}» будет удалена без возможности восстановления.`
    : 'Задача будет удалена без возможности восстановления.',
)

function dtOrDash(value) {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

async function goEdit() {
  if (!task.value) return
  await router.push({ name: 'TaskSentEdit', params: { id: String(task.value.id) } })
}

async function onConfirmDelete() {
  const ok = await deleteSentTask()
  if (ok) deleteConfirmOpen.value = false
}
</script>

<template>
  <TaskPageShell
    title="Отправленная задача"
    description="Полная карточка отправленной задачи без режима редактирования."
  >
    <div class="mb-5 flex items-center gap-3">
      <UiTaskDetailNavLink :to="{ name: 'TasksSent' }">К отправленным</UiTaskDetailNavLink>
    </div>

    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка отправленной задачи">
      <div class="skeleton h-28 rounded-2xl" />
      <div class="skeleton h-44 rounded-2xl" />
    </section>

    <section v-else-if="task" aria-label="Карточка отправленной задачи">
      <UiTaskCard
        card-summary="sent"
        expand-description
        :task="task"
        :assignee="task.assignee"
        attachments-presentation="full"
      >
        <template #meta="{ task: item }">
          <div class="grid grid-cols-1 gap-3 text-sm text-base-content/70 sm:grid-cols-2">
            <p><span class="font-medium text-base-content">Взята в работу:</span> {{ dtOrDash(item.startedAt) }}</p>
            <p><span class="font-medium text-base-content">Завершена:</span> {{ dtOrDash(item.finishedAt) }}</p>
          </div>
        </template>
        <template #actions>
          <div class="mt-1 flex flex-wrap gap-2">
            <UiSubmitButton
              v-if="isSentTaskEditable(task.status)"
              type="button"
              variant="outline"
              size="sm"
              :disabled="deletingTaskId !== null"
              @click="goEdit"
            >
              Редактировать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="danger"
              size="sm"
              :loading="deletingTaskId === task.id"
              :disabled="deletingTaskId !== null"
              @click="deleteConfirmOpen = true"
            >
              Удалить
            </UiSubmitButton>
          </div>
        </template>
      </UiTaskCard>
    </section>

    <UiConfirmModal
      v-model="deleteConfirmOpen"
      title="Удалить задачу?"
      :description="deleteConfirmDescription"
      confirm-text="Удалить"
      cancel-text="Отмена"
      confirm-variant="danger"
      :loading="deletingTaskId !== null"
      @confirm="onConfirmDelete"
    />
  </TaskPageShell>
</template>
