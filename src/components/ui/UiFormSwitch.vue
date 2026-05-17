<script setup>
defineOptions({
  inheritAttrs: false,
})

defineProps({
  label: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const model = defineModel({
  type: Boolean,
  default: false,
})
</script>

<template>
  <label class="flex w-full min-w-0 items-start justify-between gap-4 rounded-xl border border-base-300/80 bg-base-200/30 px-4 py-3">
    <span class="min-w-0">
      <span class="block text-sm font-medium text-base-content">{{ label }}</span>
      <span v-if="description" class="mt-1 block text-xs leading-relaxed text-base-content/65">{{ description }}</span>
    </span>
    <input
      v-model="model"
      type="checkbox"
      class="toggle toggle-primary mt-0.5 shrink-0"
      :disabled="disabled"
      v-bind="$attrs"
    />
  </label>
</template>
