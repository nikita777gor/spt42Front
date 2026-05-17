<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import { useToastStore } from '@/stores/toast.js'

const toast = useToastStore()
const { items } = storeToRefs(toast)

const livePoliteness = computed(() => (items.value.some((i) => i.variant === 'error') ? 'assertive' : 'polite'))

function variantClass(/** @type {string} */ v) {
  const map = {
    success: 'alert-success border-success/30 bg-base-100 text-base-content',
    error: 'alert-error border-error/30 bg-base-100 text-base-content',
    warning: 'alert-warning border-warning/30 bg-base-100 text-base-content',
    info: 'alert-info border-info/30 bg-base-100 text-base-content',
  }
  return map[v] || map.info
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(100vw-1.5rem,22rem)] flex-col items-end gap-2 sm:bottom-6 sm:right-6"
      :aria-live="livePoliteness"
      aria-relevant="additions removals"
    >
      <TransitionGroup name="ui-toast" tag="div" class="flex w-full flex-col items-end gap-2">
        <article
          v-for="t in items"
          :key="t.id"
          :class="[
            'ui-toast-item pointer-events-auto w-full rounded-2xl border shadow-lg shadow-base-300/25 ring-1 ring-base-300/40',
            'alert flex flex-col items-stretch gap-2 py-3 pl-4 pr-2',
            variantClass(t.variant),
          ]"
          :role="t.variant === 'error' ? 'alert' : 'status'"
        >
          <div class="flex items-start gap-2 pr-1">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold leading-snug">
                {{ t.title }}
              </p>
              <p v-if="t.body" class="mt-0.5 text-sm leading-relaxed opacity-90">
                {{ t.body }}
              </p>
              <details v-if="t.detail" class="mt-2 rounded-lg bg-base-200/80 p-2 text-xs">
                <summary class="cursor-pointer select-none font-medium opacity-80">Ответ сервера</summary>
                <pre class="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all font-mono leading-snug opacity-90">{{
                  t.detail
                }}</pre>
              </details>
            </div>
            <button
              type="button"
              class="btn btn-ghost btn-square btn-sm shrink-0 opacity-70 hover:opacity-100"
              aria-label="Закрыть уведомление"
              @click="toast.dismiss(t.id)"
            >
              ×
            </button>
          </div>
        </article>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.ui-toast-enter-active,
.ui-toast-leave-active {
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.22s ease;
}

.ui-toast-enter-from,
.ui-toast-leave-to {
  opacity: 0;
  transform: translateX(0.75rem) scale(0.97);
}

.ui-toast-move {
  transition: transform 0.24s ease;
}
</style>
