<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import TasksSentHeader from '@/components/tasks/TasksSentHeader.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiPaginationControls from '@/components/ui/UiPaginationControls.vue'
import UiPlaceholderPanel from '@/components/ui/UiPlaceholderPanel.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import { useCreatedTasksList } from '@/composables/useCreatedTasksList.js'
import { isSentTaskEditable } from '@/utils/sentTaskEditability.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const router = useRouter()

const {
  cards,
  loading,
  error,
  sort,
  order,
  status,
  sortOptions,
  statusOptions,
  orderItems,
  deleteCreatedTask,
  deletingTaskId,
  pagination,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
} = useCreatedTasksList()

const deleteConfirmOpen = ref(false)
const selectedTaskId = ref(null)

const selectedTask = computed(() => cards.value.find((x) => x.id === selectedTaskId.value) || null)
const deleteConfirmDescription = computed(() =>
  selectedTask.value
    ? `Задача «${selectedTask.value.title}» будет удалена без возможности восстановления.`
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

function onEditTask(id) {
  void router.push({ name: 'TaskSentEdit', params: { id: String(id) } })
}

/**
 * @param {object} t
 */
function onOpenSentDetail(t) {
  void router.push({ name: 'TaskSentDetails', params: { id: String(t.id) } })
}

function onAskDelete(id) {
  selectedTaskId.value = id
  deleteConfirmOpen.value = true
}

async function onConfirmDelete() {
  if (selectedTaskId.value == null) return
  const ok = await deleteCreatedTask(selectedTaskId.value)
  if (ok) {
    deleteConfirmOpen.value = false
    selectedTaskId.value = null
  }
}
</script>

<template>
  <TaskPageShell
    title="Отправленные"
    description="Задачи, которые вы назначили другим пользователям."
  >
    <TasksSentHeader
      v-model:sort="sort"
      v-model:order="order"
      v-model:status="status"
      :sort-options="sortOptions"
      :status-options="statusOptions"
      :order-items="orderItems"
    />

    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка отправленных задач">
      <div v-for="i in 3" :key="i" class="skeleton h-44 w-full rounded-2xl" />
    </section>

    <section v-else-if="cards.length" class="grid gap-4" aria-label="Список отправленных задач">
      <UiTaskCard
        v-for="task in cards"
        :key="task.id"
        card-summary="sent"
        :task="task"
        :assignee="task.assignee"
        attachments-presentation="count"
        open-detail-affordance
        @open-detail="onOpenSentDetail"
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
              @click="onEditTask(task.id)"
            >
              Редактировать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="danger"
              size="sm"
              :loading="deletingTaskId === task.id"
              :disabled="deletingTaskId !== null"
              @click="onAskDelete(task.id)"
            >
              Удалить
            </UiSubmitButton>
          </div>
        </template>
      </UiTaskCard>
    </section>

    <UiPlaceholderPanel
      v-else
      title="Отправленных задач пока нет"
      description="Создайте и отправьте новую задачу — она появится в этом списке."
      label="Пустой список отправленных задач"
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
