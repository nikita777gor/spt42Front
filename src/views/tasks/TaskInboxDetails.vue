<script setup>
import { computed, ref } from 'vue'

import InboxTaskStatusActions from '@/components/tasks/InboxTaskStatusActions.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import UiTaskDetailNavLink from '@/components/ui/UiTaskDetailNavLink.vue'
import { useInboxTaskDetails } from '@/composables/useInboxTaskDetails.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const { task, loading, error, statusActionTaskId, changeInboxTaskStatus } = useInboxTaskDetails()

const statusConfirmOpen = ref(false)
/** @type {import('vue').Ref<{ nextStatus: string, action: string } | null>} */
const pendingStatusChange = ref(null)

const statusModalTitle = computed(() => {
  const a = pendingStatusChange.value?.action
  if (a === 'start') return 'Начать работу над задачей?'
  if (a === 'complete') return 'Отметить задачу выполненной?'
  if (a === 'cancel') return 'Отменить задачу?'
  return 'Подтвердите действие'
})

const statusModalDescription = computed(() => {
  const a = pendingStatusChange.value?.action
  if (a === 'start') {
    return 'Задача перейдёт в статус «В работе». Если раньше не было начала работы, сервер зафиксирует время.'
  }
  if (a === 'complete') {
    return 'Статус станет «Выполнена». Время завершения будет зафиксировано на сервере.'
  }
  if (a === 'cancel') {
    return 'Статус станет «Отменена». Время отмены будет зафиксировано на сервере.'
  }
  return ''
})

const statusConfirmText = computed(() => {
  const a = pendingStatusChange.value?.action
  if (a === 'start') return 'Начать'
  if (a === 'complete') return 'Выполнить'
  if (a === 'cancel') return 'Отменить'
  return 'Подтвердить'
})

const statusConfirmVariant = computed(() => (pendingStatusChange.value?.action === 'cancel' ? 'danger' : 'primary'))

/**
 * @param {object} _task
 * @param {{ action: string, nextStatus: string }} payload
 */
function onProposeStatusChange(_task, payload) {
  pendingStatusChange.value = {
    action: payload.action,
    nextStatus: payload.nextStatus,
  }
  statusConfirmOpen.value = true
}

async function onConfirmStatusChange() {
  const p = pendingStatusChange.value
  if (!p) return
  const ok = await changeInboxTaskStatus(
    /** @type {import('@/types/tasks.js').TaskStatus} */ (p.nextStatus),
  )
  if (ok) {
    statusConfirmOpen.value = false
    pendingStatusChange.value = null
  }
}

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
</script>

<template>
  <TaskPageShell
    title="Входящая задача"
    description="Подробная карточка задачи с полным контекстом и действиями по изменению статуса."
  >
    <div class="mb-5 flex items-center gap-3">
      <UiTaskDetailNavLink :to="{ name: 'TasksAll' }">Ко входящим</UiTaskDetailNavLink>
    </div>

    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка входящей задачи">
      <div class="skeleton h-28 rounded-2xl" />
      <div class="skeleton h-44 rounded-2xl" />
    </section>

    <section v-else-if="task" aria-label="Карточка входящей задачи">
      <UiTaskCard
        card-summary="sent"
        expand-description
        :task="task"
        :assignee="task.sender"
        contact-label="Отправитель"
        show-contact-placeholder
        contact-empty-text="Данные об отправителе отсутствуют"
        attachments-presentation="full"
      >
        <template #meta="{ task: item }">
          <div class="grid grid-cols-1 gap-3 text-sm text-base-content/70 sm:grid-cols-2">
            <p><span class="font-medium text-base-content">Взята в работу:</span> {{ dtOrDash(item.startedAt) }}</p>
            <p><span class="font-medium text-base-content">Завершена:</span> {{ dtOrDash(item.finishedAt) }}</p>
          </div>
        </template>
        <template #actions>
          <InboxTaskStatusActions
            :task="task"
            :disabled="statusActionTaskId !== null"
            @propose-change="(p) => onProposeStatusChange(task, p)"
          />
        </template>
      </UiTaskCard>
    </section>

    <UiConfirmModal
      v-model="statusConfirmOpen"
      :title="statusModalTitle"
      :description="statusModalDescription"
      :confirm-text="statusConfirmText"
      cancel-text="Отмена"
      :confirm-variant="statusConfirmVariant"
      :loading="statusActionTaskId !== null"
      @confirm="onConfirmStatusChange"
    />
  </TaskPageShell>
</template>
