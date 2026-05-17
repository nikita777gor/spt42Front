<script setup>
import { UiFormTextarea as textareaClass } from '@/constants/formControls.js'

defineOptions({
  inheritAttrs: false,
})

defineProps({
  placeholder: {
    type: String,
    default: '',
  },
  ariaLabel: {
    type: String,
    default: '',
  },
})

const model = defineModel({
  type: String,
  default: '',
})
</script>

<template>
  <textarea
    v-model="model"
    :class="textareaClass"
    :placeholder="placeholder"
    :aria-label="ariaLabel || undefined"
    v-bind="$attrs"
  />
</template>
