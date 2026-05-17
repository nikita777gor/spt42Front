<script setup>
import { computed } from 'vue'

import { UiFormInputBlock, UiFormInputPill } from '@/constants/formControls.js'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps({
  /** pill — компактное поле (число, дата); block — заголовки и широкий ввод */
  variant: {
    type: String,
    default: 'pill',
    validator: (v) => ['pill', 'block'].includes(v),
  },
  type: {
    type: String,
    default: 'text',
  },
  placeholder: {
    type: String,
    default: '',
  },
  ariaLabel: {
    type: String,
    default: '',
  },
  min: {
    type: Number,
    default: undefined,
  },
  max: {
    type: Number,
    default: undefined,
  },
  step: {
    type: [Number, String],
    default: undefined,
  },
  autocomplete: {
    type: String,
    default: undefined,
  },
})

const model = defineModel({
  type: [String, Number],
  default: '',
})

const inputClass = computed(() => (props.variant === 'block' ? UiFormInputBlock : UiFormInputPill))

const numericModel = computed({
  get: () => model.value,
  set: (v) => {
    if (v === '' || v === null || typeof v === 'undefined') {
      model.value = ''
      return
    }
    const n = typeof v === 'number' ? v : Number(v)
    model.value = Number.isNaN(n) ? '' : n
  },
})
</script>

<template>
  <input
    v-if="type === 'number'"
    v-model.number="numericModel"
    :type="type"
    :class="inputClass"
    :placeholder="placeholder"
    :aria-label="ariaLabel || undefined"
    :min="min"
    :max="max"
    :step="step"
    :autocomplete="autocomplete"
    v-bind="$attrs"
  />
  <input
    v-else
    v-model="model"
    :type="type"
    :class="inputClass"
    :placeholder="placeholder"
    :aria-label="ariaLabel || undefined"
    :min="min"
    :max="max"
    :step="step"
    :autocomplete="autocomplete"
    v-bind="$attrs"
  />
</template>
