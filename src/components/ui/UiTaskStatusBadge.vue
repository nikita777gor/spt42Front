<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
  isSent: {
    type: Boolean,
    default: true,
  },
})

const statusMap = {
  PENDING: { text: 'В ожидании', cls: 'badge-ghost' },
  IN_PROGRESS: { text: 'В работе', cls: 'badge-info' },
  DONE: { text: 'Выполнена', cls: 'badge-success' },
  CANCELLED: { text: 'Отменена', cls: 'badge-error' },
}

const statusView = computed(() => statusMap[props.status] || { text: props.status, cls: 'badge-ghost' })
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <span class="badge badge-sm" :class="statusView.cls">{{ statusView.text }}</span>
    <span v-if="!isSent" class="badge badge-sm badge-neutral">Черновик (не отправлен)</span>
  </div>
</template>
