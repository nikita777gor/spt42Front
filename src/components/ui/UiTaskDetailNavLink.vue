<script setup>
/**
 * Кнопка-ссылка «назад к списку» на страницах деталей задачи (стиль как у `btn btn-ghost btn-sm`).
 */
import { RouterLink } from 'vue-router'

defineProps({
  /** @type {import('vue-router').RouteLocationRaw} */
  to: {
    type: [String, Object],
    required: true,
  },
})
</script>

<template>
  <RouterLink :to="to" class="btn btn-ghost btn-sm">
    <slot />
  </RouterLink>
</template>
