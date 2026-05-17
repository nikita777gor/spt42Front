<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  /** comfortable | compact — вертикальные отступы между блоками секции */
  density: {
    type: String,
    default: 'comfortable',
    validator: (v) => ['comfortable', 'compact'].includes(v),
  },
})
</script>

<template>
  <!-- Явная колонка + min-w-0: сетка внутри слота не сжимается и не наезжает на заголовок (без card-body). -->
  <div
    class="flex w-full min-w-0 flex-col p-6 sm:p-8"
    :class="density === 'compact' ? 'gap-4' : 'gap-6'"
  >
    <div v-if="title || description" class="flex w-full shrink-0 flex-col gap-1">
      <h2 v-if="title" class="text-lg font-semibold leading-snug text-base-content">
        {{ title }}
      </h2>
      <p v-if="description" class="max-w-prose text-sm leading-relaxed text-base-content/65">
        {{ description }}
      </p>
    </div>
    <slot />
  </div>
</template>
