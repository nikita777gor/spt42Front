<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import UiUnreadCountBadge from '@/components/ui/UiUnreadCountBadge.vue'
import { useNavigationStore } from '@/stores/navigation.js'
import { useNotificationsStore } from '@/stores/notifications.js'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const route = useRoute()
const navigation = useNavigationStore()
const notifications = useNotificationsStore()

const isActive = computed(() =>
  navigation.isNavItemActive(route.name, props.item),
)

const linkClass = computed(() => [
  'btn btn-ghost w-full justify-start gap-3 border border-transparent font-medium',
  'transition-colors duration-200',
  isActive.value
    ? 'border-primary/25 bg-primary/10 text-base-content shadow-sm'
    : 'text-base-content/80 hover:border-primary/15 hover:bg-primary/5 hover:text-base-content',
])

const iconWrapClass = computed(() => [
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors',
  isActive.value
    ? 'bg-primary/15 text-primary ring-primary/30'
    : 'bg-base-200/80 text-base-content/60 ring-base-300/70',
])

const isSettings = computed(() => props.item.icon === 'settings')
const isNotifications = computed(() => props.item.icon === 'notifications')
</script>

<template>
  <RouterLink :to="item.to" :class="linkClass" :aria-current="isActive ? 'page' : undefined">
    <span :class="iconWrapClass" aria-hidden="true">
      <svg
        v-if="isSettings"
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
        <path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.511H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        />
      </svg>
      <svg
        v-else-if="isNotifications"
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M15 18H9" />
        <path d="M18 10a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6Z" />
      </svg>
      <svg
        v-else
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
    <UiUnreadCountBadge
      v-if="isNotifications"
      :count="notifications.unreadCount"
    />
  </RouterLink>
</template>
