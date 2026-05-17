<script setup>
import { storeToRefs } from 'pinia'

import { useNetworkActivityStore } from '@/stores/networkActivity.js'

const network = useNetworkActivityStore()
const { isActive } = storeToRefs(network)
</script>

<template>
  <Transition name="ui-network-indicator">
    <div
      v-if="isActive"
      class="pointer-events-none absolute right-6 top-6 z-40"
      aria-live="polite"
      aria-label="Выполняется запрос к серверу"
      role="status"
    >
      <div
        class="inline-flex items-center gap-2 rounded-full border border-base-300/80 bg-base-100/95 px-3 py-2 text-xs font-medium text-base-content shadow-md backdrop-blur"
      >
        <span class="loading loading-spinner loading-xs text-primary" aria-hidden="true" />
        Синхронизация...
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.ui-network-indicator-enter-active,
.ui-network-indicator-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.22s ease;
}

.ui-network-indicator-enter-from,
.ui-network-indicator-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
</style>
