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
  /** aria-label / landmark */
  label: {
    type: String,
    default: undefined,
  },
  minHeightClass: {
    type: String,
    default: 'min-h-[12rem]',
  },
})
</script>

<template>
  <section
    class="card border border-dashed border-base-300/90 bg-base-100/80 shadow-sm"
    :aria-label="label"
  >
    <div
      class="card-body items-center justify-center gap-2 p-10 text-center"
      :class="minHeightClass"
    >
      <p class="text-base font-medium text-base-content/80">{{ title }}</p>
      <p class="max-w-md text-sm text-base-content/55">{{ description }}</p>
      <slot />
    </div>
  </section>
</template>
