import './assets/main.css'
import 'bootstrap-icons/font/bootstrap-icons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { registerProductionServiceWorker } from './utils/registerServiceWorker.js'

const app = createApp(App)

app.use(createPinia())

app.mount('#app')

registerProductionServiceWorker()
