import { autopilotOn, demoOn } from './autopilot/gate.js'; // first: it may give the page a place of its own in the browser
import { createApp } from 'vue';
import App from './App.vue';
import { watchNumberInputs } from './services/number-keys.js';
import { watchTyping } from './services/typing.js';
import './styles/app.css';
import './styles/main.css';
watchTyping();
watchNumberInputs();
createApp(App).mount('#app');
if (autopilotOn) void import('./autopilot/index.js').then(({ start }) => start());
if (demoOn) void import('./autopilot/demo.js').then(({ start }) => start());