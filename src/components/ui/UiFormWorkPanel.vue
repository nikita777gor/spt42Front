<script setup>
/**
 * «Плашка» формы: карточка с разделителями между секциями и нижней зоной действий.
 * Переиспользуйте для любых многошаговых / секционных форм в приложении.
 */
defineEmits({
  submit: () => true,
})
</script>

<template>
  <form class="card border border-base-300/90 bg-base-100 shadow-sm" novalidate @submit.prevent="$emit('submit')">
    <div class="divide-y divide-base-300/90">
      <slot />
    </div>
    <slot name="footer" />
  </form>
</template>
