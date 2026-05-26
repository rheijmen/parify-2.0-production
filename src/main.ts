import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { mountVercelToolbar } from '@vercel/toolbar/vite'
import router from './router'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')

// Vercel Toolbar — verschijnt alleen voor ingelogde Vercel team-leden.
// Voor anonieme bezoekers gebeurt er niks zichtbaars.
mountVercelToolbar()
