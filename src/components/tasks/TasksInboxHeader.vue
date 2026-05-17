<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import IconKanbanColumns from '@/components/ui/icons/IconKanbanColumns.vue'
import IconListBullets from '@/components/ui/icons/IconListBullets.vue'
import IconSortAsc from '@/components/ui/icons/IconSortAsc.vue'
import IconSortDesc from '@/components/ui/icons/IconSortDesc.vue'
import UiPageHeader from '@/components/ui/UiPageHeader.vue'
import UiRoundedSelect from '@/components/ui/UiRoundedSelect.vue'
import UiTabToggleGroup from '@/components/ui/UiTabToggleGroup.vue'
import { useTasksViewStore } from '@/stores/tasksView.js'

const route = useRoute()
const tasksView = useTasksViewStore()

const displayMode = computed({
  get: () => tasksView.displayMode,
  set: (v) => tasksView.setDisplayMode(v),
})

const inboxSortBy = computed({
  get: () => tasksView.inboxSortBy,
  set: (v) => tasksView.setInboxSortBy(v),
})

const inboxSortOrder = computed({
  get: () => tasksView.inboxSortOrder,
  set: (v) => tasksView.setInboxSortOrder(v),
})

const routeTabItems = computed(() =>
  tasksView.inboxListSegments.map((s) => ({
    value: s.routeName,
    label: s.label,
    to: s.to,
    ariaLabel: s.label,
  })),
)

const sortSelectOptions = computed(() =>
  tasksView.inboxSortFieldOptions.map((o) => ({
    value: o.value,
    label: o.label,
  })),
)

const sortOrderItems = [
  { value: 'asc', label: 'По возрастанию', ariaLabel: 'По возрастанию' },
  { value: 'desc', label: 'По убыванию', ariaLabel: 'По убыванию' },
]
</script>

<template>
  <header class="mb-8">
    <UiPageHeader
      bordered
      title="Входящие"
      description="Входящие и назначенные задачи между преподавателями. Выберите вид: список или канбан-доска."
    />

    <div class="mt-6">
      <UiTabToggleGroup
        v-model="displayMode"
        appearance="icon"
        aria-label="Стиль отображения задач"
        :items="tasksView.displayModeOptions"
      >
        <template #item="{ item }">
          <IconListBullets v-if="item.value === 'list'" />
          <IconKanbanColumns v-else />
        </template>
      </UiTabToggleGroup>
    </div>

    <div
      v-if="tasksView.displayMode === 'list'"
      class="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4"
    >
      <div class="min-w-0 flex-1">
        <UiTabToggleGroup
          navigation
          appearance="text"
          aria-label="Фильтр по статусу задачи"
          :items="routeTabItems"
          :active-key="route.name"
        />
      </div>

      <div
        class="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
        aria-label="Сортировка списка"
      >
        <UiRoundedSelect
          v-model="inboxSortBy"
          aria-label="Тип сортировки"
          :options="sortSelectOptions"
        />
        <UiTabToggleGroup
          v-model="inboxSortOrder"
          appearance="icon"
          aria-label="Направление сортировки"
          :items="sortOrderItems"
        >
          <template #item="{ item }">
            <IconSortAsc v-if="item.value === 'asc'" />
            <IconSortDesc v-else />
          </template>
        </UiTabToggleGroup>
      </div>
    </div>
  </header>
</template>
