<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import NavItem from '@/components/navigation/NavItem.vue'
import NavTasksGroup from '@/components/navigation/NavTasksGroup.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import { useAuthStore } from '@/stores/auth.js'
import { useNavigationStore } from '@/stores/navigation.js'
import { useNotificationsStore } from '@/stores/notifications.js'

const navigation = useNavigationStore()
const auth = useAuthStore()
const notifications = useNotificationsStore()
const router = useRouter()

const logoutModalOpen = ref(false)
const logoutLoading = ref(false)

async function onLogoutConfirm() {
  logoutLoading.value = true
  try {
    await auth.logout()
    notifications.stopPolling()
    notifications.clear()
    await router.push({ name: 'Login' })
    logoutModalOpen.value = false
  } finally {
    logoutLoading.value = false
  }
}

onMounted(() => {
  void notifications.syncUnreadCount()
  notifications.startPolling(120000)
})

onUnmounted(() => {
  notifications.stopPolling()
})
</script>

<template>
  <aside
    class="sticky top-0 flex h-dvh max-h-dvh w-64 min-w-0 shrink-0 flex-col self-start overflow-hidden border-r border-base-300 bg-base-100 shadow-sm shadow-primary/5"
    aria-label="Основная навигация"
  >
    <div v-if="auth.user" class="shrink-0 border-b border-base-300 bg-base-100 px-3 py-3">
      <div class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold leading-tight text-base-content">
            {{ auth.user.lastName }} {{ auth.user.firstName }} {{ auth.user.middleName }}
          </p>
          <p class="truncate text-xs text-base-content/60">
            {{ auth.user.position || 'Должность не указана' }}
          </p>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-sm btn-square shrink-0 text-base-content/80 hover:text-error"
          aria-label="Выйти из аккаунта"
          @click="logoutModalOpen = true"
        >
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
            <path d="M15 3h-6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />
            <path d="M10 12h10" />
            <path d="m15 8 5 4-5 4" />
          </svg>
        </button>
      </div>
    </div>

    <nav class="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden p-3 pt-3" role="navigation">
      <template v-for="item in navigation.primaryNavItems" :key="item.id">
        <NavTasksGroup v-if="item.children?.length" :item="item" />
        <NavItem v-else :item="item" />
      </template>
    </nav>

    <UiConfirmModal
      v-model="logoutModalOpen"
      title="Выйти из аккаунта?"
      description="Сессия будет завершена, для продолжения работы потребуется войти снова."
      confirm-text="Выйти"
      cancel-text="Остаться"
      confirm-variant="danger"
      :loading="logoutLoading"
      @confirm="onLogoutConfirm"
    />
  </aside>
</template>
