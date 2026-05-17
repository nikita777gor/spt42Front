<script setup>
import { useRouter } from 'vue-router'

import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'
import UiNotificationCard from '@/components/ui/UiNotificationCard.vue'
import UiPaginationControls from '@/components/ui/UiPaginationControls.vue'
import UiPageHeader from '@/components/ui/UiPageHeader.vue'
import UiPlaceholderPanel from '@/components/ui/UiPlaceholderPanel.vue'
import { useNotificationsFeed } from '@/composables/useNotificationsFeed.js'

const router = useRouter()
const {
  items,
  loading,
  error,
  pagination,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
} = useNotificationsFeed()

/**
 * Для TASK_ASSIGNED открываем входящую задачу (исполнитель),
 * для TASK_STATUS_CHANGED — отправленную (создатель).
 *
 * @param {{ taskId?: number | null, type?: string }} notification
 */
async function openTask(notification) {
  const taskId = Number(notification?.taskId)
  if (!Number.isFinite(taskId) || taskId <= 0) {
    await router.push({ name: 'TasksAll' })
    return
  }
  if (notification?.type === 'TASK_STATUS_CHANGED') {
    await router.push({ name: 'TaskSentDetails', params: { id: String(taskId) } })
    return
  }
  await router.push({ name: 'TaskInboxDetails', params: { id: String(taskId) } })
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <header class="mb-8">
      <UiPageHeader
        bordered
        title="Уведомления"
        description="Единая лента системных и рабочих уведомлений по задачам и действиям в сервисе."
      />
    </header>

    <UiInlineAlert v-if="error" class="mb-4" variant="error">
      {{ error }}
    </UiInlineAlert>

    <section v-if="loading" class="grid gap-3" aria-label="Загрузка уведомлений">
      <div v-for="i in 4" :key="i" class="skeleton h-28 rounded-2xl" />
    </section>

    <section v-else-if="items.length > 0" class="grid gap-3" aria-label="Список уведомлений">
      <UiNotificationCard
        v-for="item in items"
        :key="item.id"
        :notification="item"
        @open-task="openTask"
      />
    </section>

    <UiPlaceholderPanel
      v-else
      label="Пустой список уведомлений"
      title="Уведомлений пока нет"
      description="Когда в системе появятся новые события, они отобразятся на этой странице."
    />

    <UiPaginationControls
      v-if="!loading && pagination.totalPages > 1"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      :total="pagination.total"
      :has-next="hasNextPage"
      :has-prev="hasPrevPage"
      :loading="loading"
      @next="nextPage"
      @prev="prevPage"
    />
  </div>
</template>
