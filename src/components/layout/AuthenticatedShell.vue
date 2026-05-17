<script setup>
/**
 * Оболочка авторизованной зоны: фиксированная по вьюпорту боковая колонка + основной контент.
 * Ширина сайдбара 16rem — совпадает с `w-64` в {@link Nav}.
 */
import Nav from '@/components/navigation/Nav.vue'
</script>

<template>
  <div
    class="grid min-h-dvh w-full grid-cols-[16rem_minmax(0,1fr)] bg-base-200 text-base-content"
  >
    <Nav />
    <main id="main-content" class="relative min-h-dvh min-w-0">
      <slot />
    </main>
  </div>
</template>
