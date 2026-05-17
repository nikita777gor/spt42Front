<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'warning',
    validator: (v) => ['warning', 'error', 'success', 'info'].includes(v),
  },
  /** alert | status */
  role: {
    type: String,
    default: 'alert',
  },
})

const variantClass = computed(() => {
  const map = {
    warning: 'alert-warning',
    error: 'alert-error',
    success: 'alert-success',
    info: 'alert-info',
  }
  return map[props.variant]
})
</script>

<template>
  <div :class="['alert flex flex-wrap items-center gap-2 text-sm shadow-sm', variantClass]" :role="role">
    <span class="min-w-[12rem] flex-1">
      <slot />
    </span>
    <div v-if="$slots.actions" class="flex shrink-0 gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
