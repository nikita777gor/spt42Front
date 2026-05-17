<script setup>
import IconSortAsc from '@/components/ui/icons/IconSortAsc.vue'
import IconSortDesc from '@/components/ui/icons/IconSortDesc.vue'
import UiRoundedSelect from '@/components/ui/UiRoundedSelect.vue'
import UiTabToggleGroup from '@/components/ui/UiTabToggleGroup.vue'

defineProps({
  sortOptions: {
    type: Array,
    required: true,
  },
  statusOptions: {
    type: Array,
    required: true,
  },
  orderItems: {
    type: Array,
    required: true,
  },
})

const sort = defineModel('sort', { type: String, required: true })
const order = defineModel('order', { type: String, required: true })
const status = defineModel('status', { type: String, required: true })
</script>

<template>
  <header class="mb-6">
    <div class="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
      <UiRoundedSelect
        v-model="status"
        aria-label="Фильтр по статусу отправленных задач"
        wrapper-class="w-full max-w-none lg:min-w-[14rem]"
        :options="statusOptions"
      />
      <UiRoundedSelect
        v-model="sort"
        aria-label="Поле сортировки отправленных задач"
        wrapper-class="w-full max-w-none sm:w-auto sm:min-w-[14rem]"
        :options="sortOptions"
      />
      <UiTabToggleGroup
        v-model="order"
        appearance="icon"
        aria-label="Направление сортировки отправленных задач"
        :items="orderItems"
      >
        <template #item="{ item }">
          <IconSortAsc v-if="item.value === 'asc'" />
          <IconSortDesc v-else />
        </template>
      </UiTabToggleGroup>
    </div>
  </header>
</template>
