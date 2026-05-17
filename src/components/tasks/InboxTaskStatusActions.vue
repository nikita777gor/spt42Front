<script setup>
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'

/**
 * Кнопки смены статуса входящей задачи (исполнитель).
 * Логику подтверждения и запроса к API держит родитель.
 */
defineProps({
  task: {
    type: Object,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits({
  /** @param {{ nextStatus: string, action: 'start' | 'complete' | 'cancel' }} p */
  proposeChange: (p) =>
    p &&
    typeof p === 'object' &&
    ['start', 'complete', 'cancel'].includes(p.action) &&
    typeof p.nextStatus === 'string',
})

/**
 * @param {'start' | 'complete' | 'cancel'} action
 * @param {'IN_PROGRESS' | 'DONE' | 'CANCELLED'} nextStatus
 */
function propose(/** @type {'start'|'complete'|'cancel'} */ action, /** @type {string} */ nextStatus) {
  emit('proposeChange', { action, nextStatus })
}
</script>

<template>
  <div
    v-if="task.isSent !== false && (task.status === 'PENDING' || task.status === 'IN_PROGRESS')"
    class="mt-1 flex flex-wrap gap-2"
  >
    <template v-if="task.status === 'PENDING'">
      <UiSubmitButton
        type="button"
        variant="primary"
        size="sm"
        :disabled="disabled"
        @click="propose('start', 'IN_PROGRESS')"
      >
        Начать
      </UiSubmitButton>
      <UiSubmitButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="disabled"
        @click="propose('cancel', 'CANCELLED')"
      >
        Отменить
      </UiSubmitButton>
    </template>
    <template v-else-if="task.status === 'IN_PROGRESS'">
      <UiSubmitButton
        type="button"
        variant="primary"
        size="sm"
        :disabled="disabled"
        @click="propose('complete', 'DONE')"
      >
        Выполнить
      </UiSubmitButton>
      <UiSubmitButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="disabled"
        @click="propose('cancel', 'CANCELLED')"
      >
        Отменить
      </UiSubmitButton>
    </template>
  </div>
</template>
