import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from '@/App.vue'
import router from '@/router/index.js'
import { useAuthStore } from '@/stores/auth.js'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

useAuthStore().hydrateFromStorage()

app.use(router)
app.mount('#app')
