<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

interface GitAccount {
  name: string;
  email: string;
  alias: string;
  type: 'work' | 'personal' | 'other';
  sshKeyPath?: string;
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const route = useRoute();
const currentAccount = ref<GitAccount | null>(null);

let unsubscribeAccount: (() => void) | null = null;
let unsubscribeNav: (() => void) | null = null;

const loadCurrentAccount = async () => {
  try {
    const config = await window.electronAPI.getCurrentGitConfig();
    const accounts = await window.electronAPI.getAccounts();
    const current = accounts.find(a => a.email === config.email && a.name === config.name);
    currentAccount.value = current || null;
  } catch {
    currentAccount.value = null;
  }
};

const isActive = (path: string) => {
  return route.path === path;
};

onMounted(() => {
  loadCurrentAccount();
  
  unsubscribeAccount = window.electronAPI.onAccountChanged((account) => {
    currentAccount.value = account;
  });

  unsubscribeNav = window.electronAPI.onNavigate((path) => {
    router.push(path);
  });
});

onUnmounted(() => {
  unsubscribeAccount?.();
  unsubscribeNav?.();
});
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h1 class="sidebar-title">Git Account Manager</h1>
      </div>
      <nav class="sidebar-nav">
        <router-link to="/" class="nav-item" :class="{ active: isActive('/') }">
          <span class="nav-icon">👤</span>
          账号管理
        </router-link>
        <router-link to="/repos" class="nav-item" :class="{ active: isActive('/repos') }">
          <span class="nav-icon">📁</span>
          仓库绑定
        </router-link>
        <router-link to="/stats" class="nav-item" :class="{ active: isActive('/stats') }">
          <span class="nav-icon">📊</span>
          使用统计
        </router-link>
        <router-link to="/settings" class="nav-item" :class="{ active: isActive('/settings') }">
          <span class="nav-icon">⚙️</span>
          设置
        </router-link>
      </nav>
      <div v-if="currentAccount" class="sidebar-footer">
        <div class="current-label">当前账号</div>
        <div class="current-alias">{{ currentAccount.alias }}</div>
        <div class="current-email">{{ currentAccount.email }}</div>
      </div>
    </aside>
    <main class="main-content">
      <router-view @account-changed="loadCurrentAccount" />
    </main>
  </div>
</template>

<style scoped>
.sidebar-footer {
  padding: 16px;
  border-top: 1px solid var(--border-color);
}

.current-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.current-alias {
  font-weight: 500;
}

.current-email {
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
