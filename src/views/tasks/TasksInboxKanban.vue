<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiKanbanTaskCard from '@/components/ui/UiKanbanTaskCard.vue'
import UiPlaceholderPanel from '@/components/ui/UiPlaceholderPanel.vue'
import { useInboxKanban } from '@/composables/useInboxKanban.js'
import { VueDraggable } from 'vue-draggable-plus'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'

const router = useRouter()

const {
  columns,
  loading,
  boardColumns,
  draggableGroup,
  draggableOptions,
  statusActionTaskId,
  nextPage,
  prevPage,
  changeKanbanTaskStatus,
  onKanbanDragStart,
  onKanbanDragEnd,
} = useInboxKanban()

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
 * @param {import('sortablejs').SortableEvent} evt
 */
function handleDragEnd(evt) {
  const proposal = onKanbanDragEnd(evt)
  if (!proposal) return
  pendingStatusChange.value = proposal
  statusConfirmOpen.value = true
}

async function onConfirmStatusChange() {
  const p = pendingStatusChange.value
  if (!p) return
  const ok = await changeKanbanTaskStatus(
    p.taskId,
    /** @type {import('@/types/tasks.js').TaskStatus} */ (p.nextStatus),
  )
  if (ok) {
    statusConfirmOpen.value = false
    pendingStatusChange.value = null
  }
}

/**
 * @param {number} taskId
 */
async function openTaskDetails(taskId) {
  await router.push({ name: 'TaskInboxDetails', params: { id: String(taskId) } })
}

const totalTasksOnBoard = computed(() =>
  boardColumns.reduce((n, col) => n + columns[col.status].items.length, 0),
)
</script>

<template>
  <div>
    <section v-if="loading" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Загрузка канбана">
      <div v-for="i in 4" :key="i" class="rounded-2xl border border-base-300 bg-base-200/40 p-3">
        <div class="skeleton mb-3 h-6 w-2/3 rounded-lg" />
        <div class="space-y-2">
          <div v-for="j in 3" :key="j" class="skeleton h-20 w-full rounded-xl" />
        </div>
      </div>
    </section>

    <section
      v-else-if="totalTasksOnBoard > 0"
      class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
      aria-label="Канбан входящих задач"
    >
      <div
        v-for="col in boardColumns"
        :key="col.status"
        class="flex min-h-[12rem] flex-col rounded-2xl border border-base-300 bg-base-200/30 p-3"
        :data-kanban-status="col.status"
      >
        <h2 class="mb-3 shrink-0 text-sm font-semibold text-base-content">
          {{ col.label }}
          <span class="ml-1 font-normal text-base-content/60">({{ columns[col.status].items.length }})</span>
        </h2>
        <UiInlineAlert v-if="columns[col.status].error" class="mb-2" variant="error">
          {{ columns[col.status].error }}
        </UiInlineAlert>

        <VueDraggable
          v-model="columns[col.status].items"
          tag="ul"
          class="min-h-8 flex flex-1 flex-col gap-2"
          :group="draggableGroup"
          v-bind="draggableOptions"
          @start="onKanbanDragStart"
          @end="handleDragEnd"
        >
          <li
            v-for="task in columns[col.status].items"
            :key="task.id"
            class="list-none"
            :data-task-id="String(task.id)"
          >
            <UiKanbanTaskCard
              :task="task"
              :draggable="task.isSent !== false"
              @open-details="openTaskDetails(task.id)"
            />
          </li>
        </VueDraggable>

        <div
          v-if="columns[col.status].pagination.totalPages > 1"
          class="mt-3 flex items-center justify-between gap-2 border-t border-base-300/70 pt-2"
        >
          <p class="text-xs text-base-content/65">
            Стр. {{ columns[col.status].pagination.page }} / {{ columns[col.status].pagination.totalPages }}
            ({{ columns[col.status].pagination.total }})
          </p>
          <div class="flex items-center gap-1.5">
            <UiSubmitButton
              type="button"
              variant="outline"
              size="sm"
              :disabled="columns[col.status].loading || !columns[col.status].pagination.hasPrevPage"
              @click="prevPage(col.status)"
            >
              Назад
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="outline"
              size="sm"
              :disabled="columns[col.status].loading || !columns[col.status].pagination.hasNextPage"
              @click="nextPage(col.status)"
            >
              Дальше
            </UiSubmitButton>
          </div>
        </div>
      </div>
    </section>

    <UiPlaceholderPanel
      v-else
      title="Входящих задач нет"
      description="Когда коллега назначит вам задачу, она появится на доске."
      label="Пустой канбан входящих задач"
      min-height-class="min-h-[10rem]"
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
