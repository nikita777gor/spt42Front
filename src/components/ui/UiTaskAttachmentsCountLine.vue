<script setup>
/**
 * Компактная строка для списков: только число вложений, без списка файлов и скачивания.
 */
defineProps({
  count: {
    type: Number,
    required: true,
  },
  label: {
    type: String,
    default: 'Файлов в задаче',
  },
})
</script>

<template>
  <p class="text-sm text-base-content/70" :aria-label="`${label}: ${count}`">
    <span class="font-medium text-base-content">{{ label }}:</span>
    {{ count }}
  </p>
</template>
