<script setup>
import { computed, useSlots } from 'vue'

import UiTaskAttachmentsCountLine from '@/components/ui/UiTaskAttachmentsCountLine.vue'
import UiTaskAttachmentsPreview from '@/components/ui/UiTaskAttachmentsPreview.vue'
import UiTaskStatusBadge from '@/components/ui/UiTaskStatusBadge.vue'

const slots = useSlots()

/** Двойной щелчок по области карточки (кроме блока действий); полезная нагрузка — объект задачи. */
const emit = defineEmits(['open-detail'])

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  assignee: {
    type: Object,
    default: null,
  },
  /**
   * draft — колонки «Создано» / «Обновлено» (как у черновика).
   * sent — «Отправлено» вместо «Создано»; «Обновлено» скрывается прочерком, если updatedAt раньше sentAt.
   */
  cardSummary: {
    type: String,
    default: 'draft',
    validator: (v) => v === 'draft' || v === 'sent',
  },
  showStatus: {
    type: Boolean,
    default: true,
  },
  draftBadgeText: {
    type: String,
    default: 'Черновик (не опубликовано)',
  },
  /**
   * none — без блока вложений;
   * count — только число (списки);
   * full — превью и скачивание (страница задачи).
   */
  attachmentsPresentation: {
    type: String,
    default: 'none',
    validator: (v) => v === 'none' || v === 'count' || v === 'full',
  },
  /** У списков с переходом по двойному щелчку — курсор-указатель на «основной» зоне карточки. */
  openDetailAffordance: {
    type: Boolean,
    default: false,
  },
  /** Подпись к блоку контакта (например «Получатель» / «Отправитель»). */
  contactLabel: {
    type: String,
    default: 'Получатель',
  },
  /** Показать логин под должностью (для входящих — отправитель). */
  showContactLogin: {
    type: Boolean,
    default: false,
  },
  /** Показать плейсхолдер, если контакт не передан (например sender === null). */
  showContactPlaceholder: {
    type: Boolean,
    default: false,
  },
  contactEmptyText: {
    type: String,
    default: 'Данные о контакте отсутствуют',
  },
  /** Полный текст описания без обрезки (страница задачи); в списках оставлять false. */
  expandDescription: {
    type: Boolean,
    default: false,
  },
})

const assigneeName = computed(() => {
  const u = props.assignee
  if (!u) return 'Не найден'
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(' ')
})

const updatedAtDisplay = computed(() => {
  if (props.cardSummary === 'sent') {
    return formatUpdatedForSent(props.task)
  }
  return formatDate(props.task.updatedAt)
})

const descriptionClass = computed(() =>
  props.expandDescription
    ? 'whitespace-pre-wrap break-words text-sm leading-relaxed text-base-content/75'
    : 'line-clamp-3 text-sm leading-relaxed text-base-content/75',
)

const attachmentCount = computed(
  () => props.task.attachmentCount ?? props.task.attachments?.length ?? 0,
)

const mainAreaClass = computed(() => (props.openDetailAffordance ? 'cursor-pointer' : ''))

function onOpenDetailDblclick() {
  emit('open-detail', props.task)
}

function formatDate(value) {
  if (!value) return 'Не указан'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'Не указан'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

/** Дата или «-» (для отправленных и меток времени в одном стиле с разделом meta). */
function formatDateDash(value) {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

function formatUpdatedForSent(task) {
  const updated = task.updatedAt
  if (!updated) return '-'
  const sent = task.sentAt
  if (sent) {
    const tu = new Date(updated).getTime()
    const ts = new Date(sent).getTime()
    if (!Number.isNaN(tu) && !Number.isNaN(ts) && tu < ts) return '-'
  }
  return formatDateDash(updated)
}
</script>

<template>
  <article class="card border border-base-300/90 bg-base-100 shadow-sm">
    <div class="card-body flex flex-col gap-3 p-5 sm:p-6">
      <div :class="mainAreaClass" @dblclick="onOpenDetailDblclick">
        <div class="flex items-start justify-between gap-3">
          <h3 class="line-clamp-2 text-base font-semibold text-base-content">
            {{ task.title }}
          </h3>
          <UiTaskStatusBadge v-if="showStatus" :status="task.status" :is-sent="task.isSent" />
          <span
            v-else
            class="badge badge-sm shrink-0 border border-base-300/80 bg-base-200 text-[11px] font-medium text-base-content/80"
          >
            {{ draftBadgeText }}
          </span>
        </div>

        <p :class="descriptionClass">
          {{ task.description }}
        </p>

        <div
          v-if="assignee"
          class="mt-3 rounded-xl border border-base-300/80 bg-base-200/45 px-4 py-3"
        >
          <p class="text-xs uppercase tracking-wide text-base-content/55">{{ contactLabel }}</p>
          <p class="mt-1 text-sm font-medium text-base-content">{{ assigneeName }}</p>
          <p class="text-xs text-base-content/65">{{ assignee.position || 'Должность не указана' }}</p>
          <p v-if="showContactLogin && assignee.login" class="mt-1 text-xs text-base-content/55">
            {{ assignee.login }}
          </p>
        </div>
        <div
          v-else-if="showContactPlaceholder"
          class="mt-3 rounded-xl border border-dashed border-base-300/80 bg-base-200/30 px-4 py-3"
        >
          <p class="text-xs uppercase tracking-wide text-base-content/55">{{ contactLabel }}</p>
          <p class="mt-1 text-sm text-base-content/70">{{ contactEmptyText }}</p>
        </div>

        <div class="mt-3 grid grid-cols-1 gap-3 text-sm text-base-content/70 sm:grid-cols-2">
          <p><span class="font-medium text-base-content">Приоритет:</span> {{ task.priority }}</p>
          <p><span class="font-medium text-base-content">Срок:</span> {{ formatDate(task.deadline) }}</p>
          <p v-if="cardSummary === 'sent'">
            <span class="font-medium text-base-content">Отправлено:</span> {{ formatDateDash(task.sentAt) }}
          </p>
          <p v-else>
            <span class="font-medium text-base-content">Создано:</span> {{ formatDate(task.createdAt) }}
          </p>
          <p><span class="font-medium text-base-content">Обновлено:</span> {{ updatedAtDisplay }}</p>
        </div>

        <div v-if="slots.meta" class="mt-3 flex flex-col gap-3">
          <slot name="meta" :task="task" />
        </div>

        <UiTaskAttachmentsCountLine
          v-if="attachmentsPresentation === 'count'"
          class="mt-3"
          :count="attachmentCount"
        />

        <UiTaskAttachmentsPreview
          v-if="attachmentsPresentation === 'full'"
          class="mt-3"
          :attachments="task.attachments || []"
          title="Файлы"
        />
      </div>

      <div @dblclick.stop>
        <slot name="actions" :task="task" />
      </div>
    </div>
  </article>
</template>
