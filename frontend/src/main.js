import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';

// The typeface is installed from npm and bundled with the build, so the page looks
// the same without an internet connection.
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css';
import './assets/main.css';

createApp(App).use(createPinia()).use(router).mount('#app');
