import './assets/main.css'
import 'bootstrap-icons/font/bootstrap-icons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { captureInstallPromptEarly } from './utils/installPromptEarly.js'
import { registerProductionServiceWorker } from './utils/registerServiceWorker.js'

captureInstallPromptEarly()

const app = createApp(App)

app.use(createPinia())

app.mount('#app')

registerProductionServiceWorker()
