<script setup>
import UiPageHeader from '@/components/ui/UiPageHeader.vue'

defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <header class="mb-8">
      <UiPageHeader bordered :title="title" :description="description" />
    </header>
    <slot />
  </div>
</template>
