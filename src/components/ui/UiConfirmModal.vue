<script setup>
import { computed, nextTick, onUnmounted, ref, useId, watch } from 'vue'

import { DaisyButton } from '@/constants/daisyUi.js'

/**
 * Модальное окно подтверждения важного действия (выход, удаление и т.д.).
 * Используйте этот компонент везде, где нужен явный согласованный выбор пользователя.
 *
 * - `v-model` — открыт/закрыт.
 * - `@confirm` / `@cancel` — без автозакрытия: родитель сбрасывает `v-model` после логики (удобно для async).
 * - Блокировка прокрутки `body`, Escape, клик по подложке (если `closeOnBackdrop`).
 */

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: 'Подтвердить',
  },
  cancelText: {
    type: String,
    default: 'Отмена',
  },
  /** primary | danger | secondary — стиль кнопки подтверждения */
  confirmVariant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'danger', 'secondary'].includes(v),
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
  /** Блокировать кнопки во время async-операции (например выход по сети). */
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits({
  confirm: () => true,
  cancel: () => true,
})

const open = defineModel({
  type: Boolean,
  default: false,
})

const titleId = useId()
const descId = useId()
const cancelBtnRef = ref(null)

const confirmBtnClass = computed(
  () =>
    ({
      primary: DaisyButton.primary,
      danger: DaisyButton.danger,
      secondary: DaisyButton.secondary,
    })[props.confirmVariant],
)

let removeEsc = null

function teardownEsc() {
  if (removeEsc) {
    removeEsc()
    removeEsc = null
  }
}

function onCancel() {
  if (props.loading) return
  emit('cancel')
  open.value = false
}

function onConfirm() {
  if (props.loading) return
  emit('confirm')
}

function onBackdropClick() {
  if (!props.closeOnBackdrop || props.loading) return
  onCancel()
}

watch(open, (isOpen) => {
  document.body.style.overflow = isOpen ? 'hidden' : ''

  teardownEsc()
  if (!isOpen) return

  removeEsc = () => window.removeEventListener('keydown', onEsc)
  window.addEventListener('keydown', onEsc)

  nextTick(() => {
    cancelBtnRef.value?.focus()
  })
})

function onEsc(/** @type {KeyboardEvent} */ e) {
  if (e.key === 'Escape') {
    e.preventDefault()
    onCancel()
  }
}

onUnmounted(() => {
  teardownEsc()
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-confirm" :duration="{ enter: 400, leave: 340 }">
      <div
        v-if="open"
        class="ui-confirm-root fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center sm:p-6"
        role="presentation"
      >
        <button
          type="button"
          class="ui-confirm-backdrop absolute inset-0 border-0 bg-base-300/50"
          aria-label="Закрыть диалог"
          :disabled="loading"
          @click="onBackdropClick"
        />

        <div
          class="ui-confirm-panel relative z-10 w-full max-w-md rounded-2xl border border-base-300/90 bg-base-100 p-6 shadow-2xl shadow-primary/10 ring-1 ring-base-300/60"
          role="alertdialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          :aria-describedby="description ? descId : undefined"
          @click.stop
        >
          <h2 :id="titleId" class="text-lg font-semibold tracking-tight text-base-content">
            {{ title }}
          </h2>
          <p v-if="description" :id="descId" class="mt-2 text-sm leading-relaxed text-base-content/70">
            {{ description }}
          </p>

          <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              ref="cancelBtnRef"
              type="button"
              :class="[DaisyButton.ghost, 'w-full sm:w-auto']"
              :disabled="loading"
              @click="onCancel"
            >
              {{ cancelText }}
            </button>
            <button
              type="button"
              :class="[confirmBtnClass, 'w-full sm:w-auto']"
              :disabled="loading"
              @click="onConfirm"
            >
              <span v-if="loading" class="loading loading-spinner loading-sm" />
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Корень не меняем opacity — иначе blur «ломается» (двойное затухание + backdrop-filter без tween). */

.ui-confirm-backdrop {
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.ui-confirm-enter-active .ui-confirm-backdrop,
.ui-confirm-leave-active .ui-confirm-backdrop {
  transition:
    opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    -webkit-backdrop-filter 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    backdrop-filter 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.ui-confirm-enter-active .ui-confirm-panel,
.ui-confirm-leave-active .ui-confirm-panel {
  transition:
    opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.ui-confirm-enter-from .ui-confirm-backdrop,
.ui-confirm-leave-to .ui-confirm-backdrop {
  opacity: 0;
  -webkit-backdrop-filter: blur(0);
  backdrop-filter: blur(0);
}

.ui-confirm-enter-from .ui-confirm-panel,
.ui-confirm-leave-to .ui-confirm-panel {
  opacity: 0;
  transform: scale(0.94) translateY(0.75rem);
}

@media (min-width: 640px) {
  .ui-confirm-enter-from .ui-confirm-panel,
  .ui-confirm-leave-to .ui-confirm-panel {
    transform: scale(0.94) translateY(0.5rem);
  }
}
</style>
