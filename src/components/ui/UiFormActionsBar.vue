<script setup>
defineProps({
  /** Сообщение об ошибке отправки / сервера (справа на широких экранах). */
  errorMessage: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div
    class="card-actions flex-col items-stretch gap-3 border-t border-base-300/90 bg-base-200/25 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8"
  >
    <div class="sm:order-1">
      <slot />
    </div>
    <p v-if="errorMessage" class="text-sm text-error sm:order-2 sm:max-w-md sm:text-right">
      {{ errorMessage }}
    </p>
  </div>
</template>
