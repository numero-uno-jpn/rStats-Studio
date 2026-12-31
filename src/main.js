import { createApp } from 'vue';
import App from './App.vue';
import { watchNumberInputs } from './services/number-keys.js';
import { watchTyping } from './services/typing.js';
import './styles/app.css';
import './styles/main.css';
watchTyping();
watchNumberInputs();
createApp(App).mount('#app');