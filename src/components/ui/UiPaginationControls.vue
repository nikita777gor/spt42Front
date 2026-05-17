<script setup>
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'

defineProps({
  page: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    default: 0,
  },
  hasNext: {
    type: Boolean,
    default: false,
  },
  hasPrev: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits({
  prev: () => true,
  next: () => true,
})
</script>

<template>
  <nav
    class="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-300/80 bg-base-100 px-4 py-3"
    aria-label="Пагинация"
  >
    <p class="text-sm text-base-content/70">
      Страница <span class="font-medium text-base-content">{{ page }}</span>
      из <span class="font-medium text-base-content">{{ totalPages }}</span>
      <span class="ml-2 text-base-content/60">({{ total }} записей)</span>
    </p>

    <div class="flex items-center gap-2">
      <UiSubmitButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="loading || !hasPrev"
        @click="emit('prev')"
      >
        Назад
      </UiSubmitButton>
      <UiSubmitButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="loading || !hasNext"
        @click="emit('next')"
      >
        Дальше
      </UiSubmitButton>
    </div>
  </nav>
</template>
