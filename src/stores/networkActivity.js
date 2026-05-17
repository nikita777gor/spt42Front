import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useNetworkActivityStore = defineStore('networkActivity', () => {
  const pendingCount = ref(0)
  const isActive = computed(() => pendingCount.value > 0)

  function begin() {
    pendingCount.value += 1
  }

  function end() {
    if (pendingCount.value > 0) pendingCount.value -= 1
  }

  return {
    pendingCount,
    isActive,
    begin,
    end,
  }
})
