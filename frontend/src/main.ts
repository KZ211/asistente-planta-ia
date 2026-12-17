import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// Equivale a envolver <App/> en <Provider store={...}> en React.
createApp(App).use(createPinia()).mount('#app')
