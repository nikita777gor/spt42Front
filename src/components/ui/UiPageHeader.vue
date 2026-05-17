<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  /** Нижняя граница и отступ (блок заголовка страницы). */
  bordered: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div :class="[bordered ? 'border-b border-base-300 pb-6' : '']">
    <div class="mb-2 h-1 w-14 rounded-full bg-primary" aria-hidden="true" />
    <h1 class="text-3xl font-semibold tracking-tight text-base-content sm:text-4xl">{{ title }}</h1>
    <p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/70">{{ description }}</p>
    <slot name="after" />
  </div>
</template>
