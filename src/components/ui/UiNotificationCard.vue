<script setup>
import { computed } from 'vue'

import UiNotificationTypeBadge from '@/components/ui/UiNotificationTypeBadge.vue'

const props = defineProps({
  notification: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits({
  openTask: (notification) => notification && typeof notification === 'object',
})

const createdAtText = computed(() => formatDate(props.notification.createdAt))
const unread = computed(() => props.notification.isRead === false)
const statusTransitionText = computed(() => {
  if (props.notification.type !== 'TASK_STATUS_CHANGED') return ''
  const payload = props.notification.payload
  const prev = typeof payload?.previousStatusLabel === 'string' ? payload.previousStatusLabel : ''
  const current = typeof payload?.currentStatusLabel === 'string' ? payload.currentStatusLabel : ''
  if (!prev || !current) return ''
  return `${prev} -> ${current}`
})

function onOpenTaskClick() {
  const id = Number(props.notification.taskId)
  if (!Number.isFinite(id) || id <= 0) return
  emit('openTask', props.notification)
}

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
  <article
    class="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm"
    :data-notification-id="String(notification.id)"
    :data-task-id="notification.taskId != null ? String(notification.taskId) : ''"
  >
    <div class="mb-2 flex items-start justify-between gap-3">
      <UiNotificationTypeBadge :type="notification.type" />
      <span
        class="badge badge-xs"
        :class="unread ? 'badge-primary' : 'badge-ghost text-base-content/60'"
      >
        {{ unread ? 'Новое' : 'Прочитано' }}
      </span>
    </div>

    <h3 class="text-sm font-semibold text-base-content">
      {{ notification.title }}
    </h3>

    <p class="mt-1 text-sm leading-relaxed text-base-content/75">
      {{ notification.message }}
    </p>
    <p
      v-if="statusTransitionText"
      class="mt-1 text-xs font-medium text-base-content/65"
    >
      Статус: {{ statusTransitionText }}
    </p>

    <div class="mt-3 flex items-center justify-between gap-2">
      <span class="text-xs text-base-content/60">{{ createdAtText }}</span>
      <button
        v-if="notification.taskId"
        type="button"
        class="btn btn-ghost btn-xs"
        @click="onOpenTaskClick"
      >
        К задаче #{{ notification.taskId }}
      </button>
    </div>
  </article>
</template>
