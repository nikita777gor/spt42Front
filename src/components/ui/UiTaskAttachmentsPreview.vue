<script setup>
import { computed, ref, useId, watch } from 'vue'

import { buildDevApiErrorDetail } from '@/api/apiErrorDetail.js'
import { ApiError } from '@/api/apiError.js'
import { useToast } from '@/composables/useToast.js'
import * as taskAttachmentsApi from '@/services/taskAttachmentsApi.js'
import { formatFileSize } from '@/utils/formatFileSize.js'

/**
 * Компактный список вложений в карточке задачи: скачивание по клику на строку,
 * сворачивание длинного списка с раскрытием по кнопке.
 */
const props = defineProps({
  attachments: {
    type: Array,
    default: () => [],
  },
  /** Сколько строк показывать в свёрнутом виде. */
  maxVisible: {
    type: Number,
    default: 3,
  },
  title: {
    type: String,
    default: 'Вложения',
  },
  /**
   * Скачивание через GET …/download (нужны id и taskId у каждого элемента).
   * Выключите, если используете только отображение без API.
   */
  downloadOnClick: {
    type: Boolean,
    default: true,
  },
})

const toast = useToast()
const listId = useId()
const expanded = ref(false)
const downloadingId = ref(null)

const maxInitial = computed(() => Math.max(1, props.maxVisible))

const hiddenCount = computed(() => Math.max(0, props.attachments.length - maxInitial.value))

const displayedAttachments = computed(() => {
  if (expanded.value || props.attachments.length <= maxInitial.value) {
    return props.attachments
  }
  return props.attachments.slice(0, maxInitial.value)
})

const showExpandToggle = computed(() => !expanded.value && hiddenCount.value > 0)
const showCollapseToggle = computed(() => expanded.value && hiddenCount.value > 0)

function canDownload(attachment) {
  return (
    props.downloadOnClick &&
    attachment &&
    typeof attachment.id === 'number' &&
    typeof attachment.taskId === 'number'
  )
}

/**
 * @param {import('@/types/tasks.js').TaskAttachment} attachment
 */
async function onRowActivate(attachment) {
  if (!canDownload(attachment)) return
  downloadingId.value = attachment.id
  try {
    await taskAttachmentsApi.download(
      attachment.taskId,
      attachment.id,
      attachment.originalName || 'attachment',
    )
  } catch (err) {
    const e = err instanceof ApiError ? err : new ApiError('Не удалось скачать вложение', 'UNKNOWN')
    toast.error({
      title: 'Не удалось скачать вложение',
      body: e.message,
      detail: buildDevApiErrorDetail(e),
    })
  } finally {
    downloadingId.value = null
  }
}

function toggleExpanded() {
  expanded.value = !expanded.value
}

watch(
  () => props.attachments,
  () => {
    expanded.value = false
  },
  { deep: true },
)
</script>

<template>
  <section
    v-if="attachments.length"
    class="rounded-xl border border-base-300/80 bg-base-200/35 px-4 py-3"
    aria-label="Вложения задачи"
  >
    <p class="text-xs uppercase tracking-wide text-base-content/55">
      {{ title }} ({{ attachments.length }})
    </p>
    <ul :id="listId" class="mt-2 space-y-1">
      <li v-for="attachment in displayedAttachments" :key="attachment.id">
        <button
          v-if="canDownload(attachment)"
          type="button"
          class="flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm text-base-content/85 transition-colors hover:bg-base-300/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          :disabled="downloadingId === attachment.id"
          :aria-busy="downloadingId === attachment.id"
          :aria-label="`Скачать файл ${attachment.originalName}`"
          @click="onRowActivate(attachment)"
        >
          <span class="min-w-0 truncate">{{ attachment.originalName }}</span>
          <span class="flex shrink-0 items-center gap-2 text-xs text-base-content/60">
            <span
              v-if="downloadingId === attachment.id"
              class="loading loading-spinner loading-xs text-primary"
              aria-hidden="true"
            />
            {{ formatFileSize(attachment.size) }}
          </span>
        </button>
        <div
          v-else
          class="flex w-full min-w-0 items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm text-base-content/85"
        >
          <span class="min-w-0 truncate">{{ attachment.originalName }}</span>
          <span class="shrink-0 text-xs text-base-content/60">{{ formatFileSize(attachment.size) }}</span>
        </div>
      </li>
      <li v-if="showExpandToggle" class="pt-0.5">
        <button
          type="button"
          class="btn btn-ghost btn-xs h-auto min-h-0 gap-1 px-2 py-1 font-normal text-base-content/70 hover:text-base-content"
          :aria-expanded="false"
          :aria-controls="listId"
          @click="toggleExpanded"
        >
          Ещё {{ hiddenCount }}
          <span class="text-base-content/50">· развернуть</span>
        </button>
      </li>
      <li v-else-if="showCollapseToggle" class="pt-0.5">
        <button
          type="button"
          class="btn btn-ghost btn-xs h-auto min-h-0 gap-1 px-2 py-1 font-normal text-base-content/70 hover:text-base-content"
          :aria-expanded="true"
          :aria-controls="listId"
          @click="toggleExpanded"
        >
          Свернуть
        </button>
      </li>
    </ul>
  </section>
</template>
