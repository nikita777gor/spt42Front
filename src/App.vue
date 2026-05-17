<script setup>
import { RouterView } from 'vue-router'

import AuthenticatedShell from '@/components/layout/AuthenticatedShell.vue'
import UiToastStack from '@/components/ui/UiToastStack.vue'
import { useAuthStore } from '@/stores/auth.js'

const auth = useAuthStore()
</script>

<template>
  <AuthenticatedShell v-if="auth.isAuthenticated">
    <RouterView />
  </AuthenticatedShell>
  <RouterView v-else />
  <UiToastStack />
</template>
