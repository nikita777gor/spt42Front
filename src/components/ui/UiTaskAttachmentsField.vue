<script setup>
import UiInlineAlert from '@/components/ui/UiInlineAlert.vue'

defineProps({
  items: {
    type: Array,
    required: true,
  },
  syncing: {
    type: Boolean,
    default: false,
  },
  emptyText: {
    type: String,
    default: 'Файлы не добавлены',
  },
  downloadingId: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits({
  add: (files) => Array.isArray(files),
  remove: () => true,
  download: () => true,
})

function onPick(/** @type {Event} */ e) {
  const input = /** @type {HTMLInputElement} */ (e.target)
  if (!input.files?.length) return
  emit('add', Array.from(input.files))
  input.value = ''
}

function humanSize(size) {
  if (!size && size !== 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = size
  let idx = 0
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024
    idx += 1
  }
  return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`
}
</script>

<template>
  <div class="rounded-2xl border border-base-300/90 bg-base-100 p-4">
    <div class="mb-3 flex items-center justify-between gap-2">
      <p class="text-sm font-medium text-base-content">Вложения</p>
      <label class="btn btn-outline btn-sm border-base-300">
        Добавить файлы
        <input class="hidden" type="file" multiple @change="onPick" />
      </label>
    </div>

    <ul v-if="items.length" class="space-y-2">
      <li
        v-for="item in items"
        :key="item.key"
        class="flex items-center justify-between gap-3 rounded-xl border border-base-300/75 bg-base-200/40 px-3 py-2"
      >
        <div class="min-w-0">
          <p class="truncate text-sm text-base-content">{{ item.fileName }}</p>
          <p class="text-xs text-base-content/60">
            {{ humanSize(item.size) }}
            <span v-if="item.state === 'pending'" class="ml-1 text-warning">(ожидает загрузки)</span>
          </p>
        </div>
        <div class="flex items-center gap-1">
          <button
            v-if="item.state === 'uploaded'"
            type="button"
            class="btn btn-ghost btn-xs"
            :disabled="syncing || downloadingId === item.id"
            @click="$emit('download', item)"
          >
            {{ downloadingId === item.id ? '...' : 'Скачать' }}
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :disabled="syncing"
            @click="$emit('remove', item)"
          >
            Удалить
          </button>
        </div>
      </li>
    </ul>
    <p v-else class="text-sm text-base-content/55">
      {{ emptyText }}
    </p>

    <UiInlineAlert v-if="syncing" class="mt-3" variant="info">
      Синхронизация вложений...
    </UiInlineAlert>
  </div>
</template>
