import { createApp } from 'vue';
import App from './App.vue';
import { watchTyping } from './services/typing.js';
import './styles/app.css';
import './styles/main.css';
watchTyping();
createApp(App).mount('#app');