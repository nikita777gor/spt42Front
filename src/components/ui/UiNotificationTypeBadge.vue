<script setup>
import { computed } from 'vue'
import { notificationTypeView } from '@/constants/notificationTypes.js'

const props = defineProps({
  type: {
    type: String,
    required: true,
  },
})

const view = computed(() => notificationTypeView(props.type))
</script>

<template>
  <span class="badge badge-sm gap-1.5" :class="view.badgeClass">
    <svg
      v-if="view.icon === 'assigned'"
      class="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
    <svg
      v-else-if="view.icon === 'status'"
      class="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
    <span>{{ view.label }}</span>
  </span>
</template>
