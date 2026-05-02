import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import App from './App.vue';
import './styles/index.css';

import AccountsPage from './pages/AccountsPage.vue';
import AddAccountPage from './pages/AddAccountPage.vue';
import ReposPage from './pages/ReposPage.vue';
import StatsPage from './pages/StatsPage.vue';
import SettingsPage from './pages/SettingsPage.vue';

const routes = [
  { path: '/', component: AccountsPage },
  { path: '/accounts/add', component: AddAccountPage },
  { path: '/repos', component: ReposPage },
  { path: '/stats', component: StatsPage },
  { path: '/settings', component: SettingsPage },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

const app = createApp(App);
app.use(router);
app.mount('#app');
