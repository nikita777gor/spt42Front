<script setup>
import { computed, useId } from 'vue'

/**
 * Нативный select в едином стиле приложения (скругление, фокус).
 * @typedef {{ value: string, label: string }} SelectOption
 */
const props = defineProps({
  options: {
    type: Array,
    required: true,
  },
  ariaLabel: {
    type: String,
    required: true,
  },
  /** Обёртка: ограничения ширины */
  wrapperClass: {
    type: String,
    default: 'w-full min-w-[12rem] max-w-[16rem] sm:w-auto',
  },
  /** Связь с внешним label (например {@link UiFormField}); иначе генерируется id. */
  fieldId: {
    type: String,
    default: '',
  },
})

const model = defineModel({
  type: String,
  required: true,
})

const autoId = useId()
const selectId = computed(() => props.fieldId || autoId)
</script>

<template>
  <div :class="wrapperClass">
    <select
      :id="selectId"
      v-model="model"
      class="select select-bordered select-sm h-10 min-h-10 w-full rounded-full border-base-300/80 bg-base-100 pl-4 pr-10 text-sm font-medium text-base-content shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
      :aria-label="ariaLabel"
    >
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </div>
</template>
