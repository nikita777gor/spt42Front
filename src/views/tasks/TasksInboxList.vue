<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import InboxTaskStatusActions from '@/components/tasks/InboxTaskStatusActions.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiPaginationControls from '@/components/ui/UiPaginationControls.vue'
import UiPlaceholderPanel from '@/components/ui/UiPlaceholderPanel.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import { useInboxTasksList } from '@/composables/useInboxTasksList.js'

const router = useRouter()

const {
  cards,
  loading,
  error,
  pagination,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  changeInboxTaskStatus,
  statusActionTaskId,
} = useInboxTasksList()

const statusConfirmOpen = ref(false)
/** @type {import('vue').Ref<{ taskId: number, nextStatus: string, action: string } | null>} */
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
 * @param {object} task
 * @param {{ action: string, nextStatus: string }} payload
 */
function onProposeStatusChange(task, payload) {
  pendingStatusChange.value = {
    taskId: task.id,
    action: payload.action,
    nextStatus: payload.nextStatus,
  }
  statusConfirmOpen.value = true
}

async function onConfirmStatusChange() {
  const p = pendingStatusChange.value
  if (!p) return
  const ok = await changeInboxTaskStatus(
    p.taskId,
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

/**
 * @param {object} t
 */
function onOpenInboxDetail(t) {
  void router.push({ name: 'TaskInboxDetails', params: { id: String(t.id) } })
}
</script>

<template>
  <div>
    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка входящих задач">
      <div v-for="i in 3" :key="i" class="skeleton h-44 w-full rounded-2xl" />
    </section>

    <section v-else-if="cards.length" class="grid gap-4" aria-label="Список входящих задач">
      <UiTaskCard
        v-for="task in cards"
        :key="task.id"
        card-summary="sent"
        :task="task"
        :assignee="task.sender"
        contact-label="Отправитель"
        show-contact-placeholder
        contact-empty-text="Данные об отправителе отсутствуют"
        attachments-presentation="count"
        open-detail-affordance
        @open-detail="onOpenInboxDetail"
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

    <UiPlaceholderPanel
      v-else
      title="Входящих задач нет"
      description="Когда коллега назначит вам задачу, она появится в этом списке."
      label="Пустой список входящих задач"
      min-height-class="min-h-[10rem]"
    />

    <UiPaginationControls
      v-if="!loading && pagination.totalPages > 1"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      :total="pagination.total"
      :has-next="hasNextPage"
      :has-prev="hasPrevPage"
      :loading="loading"
      @next="nextPage"
      @prev="prevPage"
    />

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
  </div>
</template>
