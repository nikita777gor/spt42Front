<script setup>
defineProps({
  loading: {
    type: Boolean,
    required: true,
  },
  minHeightClass: {
    type: String,
    default: 'min-h-[14rem]',
  },
})
</script>

<template>
  <div class="relative">
    <Transition name="ui-async-fade" mode="out-in">
      <div
        v-if="loading"
        key="loader"
        class="grid place-items-center rounded-2xl border border-base-300/80 bg-base-100/85"
        :class="minHeightClass"
      >
        <div class="flex items-center gap-3 text-sm text-base-content/75">
          <span class="loading loading-spinner loading-md text-primary" aria-hidden="true" />
          Загрузка данных...
        </div>
      </div>
      <div v-else key="content">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.ui-async-fade-enter-active,
.ui-async-fade-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.3s ease;
}

.ui-async-fade-enter-from,
.ui-async-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
