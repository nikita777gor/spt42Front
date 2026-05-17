<script setup>
import { computed } from 'vue'

import UiTaskPriorityBadge from '@/components/ui/UiTaskPriorityBadge.vue'

/**
 * Компактная карточка задачи для канбана:
 * ключевые поля + переход в подробный просмотр по двойному клику.
 */
const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  /** false — элемент попадает под filter Sortable и не перетаскивается (черновик и т.п.). */
  draggable: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits({
  openDetails: () => true,
})

const senderName = computed(() => {
  const user = props.task?.sender
  if (!user) return 'Отправитель не указан'
  const full = [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ')
  return full || user.login || 'Отправитель не указан'
})

function formatDate(value) {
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
  <div
    class="rounded-xl border border-base-300 bg-base-100 p-3 shadow-sm transition-[box-shadow,transform] hover:shadow-md active:cursor-grabbing"
    :class="draggable ? 'cursor-grab' : 'kanban-task-card--static cursor-default opacity-90'"
    @dblclick.stop="emit('openDetails')"
  >
    <div class="mb-2 flex items-center justify-between gap-2">
      <UiTaskPriorityBadge :priority="task.priority" />
      <span class="text-[11px] text-base-content/60">#{{ task.id }}</span>
    </div>

    <h3 class="line-clamp-2 text-sm font-semibold leading-snug text-base-content">
      {{ task.title || 'Без названия' }}
    </h3>
    <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-base-content/70">
      {{ task.description?.trim() ? task.description : 'Описание не указано' }}
    </p>

    <dl class="mt-3 grid grid-cols-1 gap-1.5 text-xs text-base-content/75">
      <div class="flex items-start justify-between gap-2">
        <dt class="text-base-content/55">Отправлена:</dt>
        <dd class="text-right">{{ formatDate(task.sentAt || task.createdAt) }}</dd>
      </div>
      <div class="flex items-start justify-between gap-2">
        <dt class="text-base-content/55">Срок:</dt>
        <dd class="text-right">{{ formatDate(task.deadline) }}</dd>
      </div>
      <div class="flex items-start justify-between gap-2">
        <dt class="text-base-content/55">Отправитель:</dt>
        <dd class="line-clamp-1 text-right">{{ senderName }}</dd>
      </div>
    </dl>
  </div>
</template>
