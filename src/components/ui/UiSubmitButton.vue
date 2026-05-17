<script setup>
import { computed } from 'vue'

import { DaisyButton } from '@/constants/daisyUi.js'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  /** primary | secondary | danger | outline */
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'danger', 'outline'].includes(v),
  },
  type: {
    type: String,
    default: 'submit',
  },
  /** sm | md */
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md'].includes(v),
  },
})

const btnClass = computed(() => {
  const map = {
    primary: DaisyButton.primary,
    secondary: DaisyButton.secondary,
    danger: DaisyButton.danger,
    outline: DaisyButton.outline,
  }
  const sizeClass = props.size === 'sm' ? 'btn-sm' : ''
  return [map[props.variant], sizeClass]
})
</script>

<template>
  <button
    :type="type"
    :class="[btnClass, 'gap-2']"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="loading loading-spinner loading-sm" aria-hidden="true" />
    <slot />
  </button>
</template>
