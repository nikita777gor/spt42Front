<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 0,
  },
  maxDisplay: {
    type: Number,
    default: 99,
  },
})

const normalized = computed(() => Math.max(0, Number(props.count) || 0))
const visible = computed(() => normalized.value > 0)
const label = computed(() => (normalized.value > props.maxDisplay ? `${props.maxDisplay}+` : String(normalized.value)))
</script>

<template>
  <span
    v-if="visible"
    class="badge badge-xs badge-error h-5 min-w-5 px-1.5 font-semibold leading-none text-error-content"
    :aria-label="`Непрочитанные уведомления: ${label}`"
  >
    {{ label }}
  </span>
</template>
