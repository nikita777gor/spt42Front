<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { DaisyButton } from '@/constants/daisyUi.js'
import { useAuthStore } from '@/stores/auth.js'

const auth = useAuthStore()

const homeRoute = computed(() => (auth.isAuthenticated ? { name: 'TasksAll' } : { name: 'Login' }))

const homeLabel = computed(() => (auth.isAuthenticated ? 'К входящим' : 'На страницу входа'))
</script>

<template>
  <div class="mx-auto flex max-w-lg flex-col justify-center px-6 py-20">
    <div
      class="alert alert-soft border border-base-300 border-l-4 border-l-primary bg-base-100 text-base-content shadow-sm"
    >
      <div>
        <h1 class="text-lg font-semibold">Страница не найдена</h1>
        <p class="mt-1 text-sm text-base-content/70">Проверьте адрес или вернитесь в приложение.</p>
      </div>
    </div>
    <RouterLink :class="[DaisyButton.primary, 'mt-6 w-fit']" :to="homeRoute">{{ homeLabel }}</RouterLink>
  </div>
</template>
