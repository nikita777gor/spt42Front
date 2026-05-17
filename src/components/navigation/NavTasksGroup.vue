<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { useNavigationStore } from '@/stores/navigation.js'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const route = useRoute()
const navigation = useNavigationStore()

const isSectionActive = computed(() => navigation.isNavItemActive(route.name, props.item))

function childActive(child) {
  return child.matchesRouteNames.includes(route.name)
}

const summaryClass = computed(() => [
  'btn btn-ghost relative flex w-full cursor-pointer items-center justify-start gap-3 border border-transparent font-medium transition-colors duration-200',
  'list-none [&::-webkit-details-marker]:hidden',
  isSectionActive.value
    ? 'border-primary/25 bg-primary/10 text-base-content shadow-sm'
    : 'text-base-content/80 hover:border-primary/15 hover:bg-primary/5 hover:text-base-content',
])

const iconWrapClass = computed(() => [
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors',
  isSectionActive.value
    ? 'bg-primary/15 text-primary ring-primary/30'
    : 'bg-base-200/80 text-base-content/60 ring-base-300/70',
])

function childLinkClass(child) {
  return [
    'block w-full rounded-lg py-2 pl-3 pr-3 text-sm font-medium transition-colors',
    childActive(child)
      ? 'bg-primary/12 text-primary ring-1 ring-primary/25'
      : 'text-base-content/75 hover:bg-base-200/70 hover:text-base-content',
  ]
}
</script>

<template>
  <details class="w-full" :open="isSectionActive">
    <summary :class="summaryClass">
      <span :class="iconWrapClass" aria-hidden="true">
        <svg
          class="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v0Z" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      </span>
      <span class="min-w-0 flex-1 truncate text-left">{{ item.label }}</span>
      <svg
        class="h-4 w-4 shrink-0 opacity-60 transition-transform"
        :class="{ '-rotate-90': !isSectionActive, 'rotate-0': isSectionActive }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </summary>
    <ul class="mt-1 space-y-0.5 border-l border-base-300/70 pl-3 ml-5" role="list">
      <li v-for="child in item.children" :key="child.id">
        <RouterLink
          :to="child.to"
          :class="childLinkClass(child)"
          :aria-current="childActive(child) ? 'page' : undefined"
        >
          {{ child.label }}
        </RouterLink>
      </li>
    </ul>
  </details>
</template>
