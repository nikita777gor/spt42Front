<script setup>
defineProps({
  /** Роль контейнера (например tablist). */
  role: {
    type: String,
    default: undefined,
  },
  /** Подпись для скринридеров. */
  ariaLabel: {
    type: String,
    default: undefined,
  },
  /**
   * inline — компактная ширина по контенту;
   * block — flex на всю ширину родителя (сегменты статуса).
   */
  layout: {
    type: String,
    default: 'inline',
    validator: (v) => ['inline', 'block'].includes(v),
  },
  /** Дополнительные классы на корень (например lg:max-w-5xl). */
  rootClass: {
    type: String,
    default: '',
  },
  /** Промежуток между дочерними кнопками (иконки сортировки, табы с зазором). */
  gap: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div
    :class="[
      'rounded-full bg-base-300/30 p-1 shadow-inner ring-1 ring-base-300/70',
      layout === 'inline' ? 'inline-flex' : 'flex w-full flex-wrap sm:flex-nowrap',
      gap ? 'gap-1' : '',
      rootClass,
    ]"
    :role="role"
    :aria-label="ariaLabel"
  >
    <slot />
  </div>
</template>
