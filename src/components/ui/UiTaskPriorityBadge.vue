<script setup>
import { computed } from 'vue'

const props = defineProps({
  priority: {
    type: Number,
    default: 0,
  },
})

const view = computed(() => {
  const value = Number.isFinite(props.priority) ? Math.max(0, Math.min(10, Math.round(props.priority))) : 0
  if (value >= 8) return { label: `Приоритет ${value}`, cls: 'badge-error' }
  if (value >= 4) return { label: `Приоритет ${value}`, cls: 'badge-warning' }
  return { label: `Приоритет ${value}`, cls: 'badge-ghost' }
})
</script>

<template>
  <span class="badge badge-sm" :class="view.cls">{{ view.label }}</span>
</template>
