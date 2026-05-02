<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

interface GitAccount {
  name: string;
  email: string;
  alias: string;
  type: 'work' | 'personal' | 'other';
  sshKeyPath?: string;
  createdAt: string;
  updatedAt: string;
}

interface CurrentGitConfig {
  name: string;
  email: string;
}

const emit = defineEmits<{
  (e: 'account-changed'): void;
}>();

const router = useRouter();
const accounts = ref<GitAccount[]>([]);
const currentConfig = ref<CurrentGitConfig | null>(null);
const defaultAlias = ref<string | undefined>();
const loading = ref(true);

const loadData = async () => {
  loading.value = true;
  try {
    const [accountList, config, defaultAcct] = await Promise.all([
      window.electronAPI.getAccounts(),
      window.electronAPI.getCurrentGitConfig(),
      window.electronAPI.getDefaultAccount(),
    ]);
    accounts.value = accountList;
    currentConfig.value = config;
    defaultAlias.value = defaultAcct?.alias;
  } catch (error) {
    console.error('Failed to load accounts:', error);
  } finally {
    loading.value = false;
  }
};

const handleSwitch = async (alias: string) => {
  try {
    await window.electronAPI.switchAccount(alias, 'global');
    const config = await window.electronAPI.getCurrentGitConfig();
    currentConfig.value = config;
    emit('account-changed');
  } catch (error) {
    alert((error as Error).message);
  }
};

const handleSetDefault = async (alias: string) => {
  try {
    await window.electronAPI.setDefaultAccount(alias);
    defaultAlias.value = alias;
  } catch (error) {
    alert((error as Error).message);
  }
};

const handleDelete = async (alias: string) => {
  if (!confirm(`确定要删除账号 "${alias}" 吗？`)) {
    return;
  }
  try {
    await window.electronAPI.removeAccount(alias);
    loadData();
    emit('account-changed');
  } catch (error) {
    alert((error as Error).message);
  }
};

const isCurrentAccount = (account: GitAccount) => {
  return currentConfig.value?.email === account.email && currentConfig.value?.name === account.name;
};

const getTypeClass = (type: string) => {
  return `type-${type}`;
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case 'work': return '工作';
    case 'personal': return '个人';
    default: return '其他';
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">账号管理</h1>
      <p class="page-subtitle">管理您的 Git 账号，快速切换全局配置</p>
    </div>

    <div v-if="currentConfig" class="current-account-banner">
      <div class="current-account-info">
        <h3>当前全局账号</h3>
        <h2>{{ currentConfig.name }}</h2>
        <p>{{ currentConfig.email }}</p>
      </div>
      <div class="quick-switch">
        <button
          v-for="account in accounts.slice(0, 3)"
          :key="account.alias"
          class="quick-switch-btn"
          :class="{ active: isCurrentAccount(account) }"
          @click="handleSwitch(account.alias)"
        >
          {{ account.alias }}
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">账号列表 ({{ accounts.length }})</h2>
        <button class="btn btn-primary" @click="router.push('/accounts/add')">
          + 添加账号
        </button>
      </div>

      <div v-if="loading" class="empty-state">加载中...</div>

      <div v-else-if="accounts.length === 0" class="empty-state">
        <div class="empty-icon">👤</div>
        <div class="empty-title">暂无账号</div>
        <div class="empty-description">添加您的第一个 Git 账号开始使用</div>
        <button class="btn btn-primary" @click="router.push('/accounts/add')">
          添加账号
        </button>
      </div>

      <div v-else class="account-list">
        <div
          v-for="account in accounts"
          :key="account.alias"
          class="account-item"
          :class="{ current: isCurrentAccount(account) }"
        >
          <div class="account-avatar">
            {{ account.alias.charAt(0).toUpperCase() }}
          </div>
          <div class="account-info">
            <div class="account-alias">
              {{ account.alias }}
              <span v-if="isCurrentAccount(account)" class="badge badge-current">当前</span>
              <span v-if="defaultAlias === account.alias" class="badge badge-default">默认</span>
              <span class="account-type" :class="getTypeClass(account.type)">
                {{ getTypeLabel(account.type) }}
              </span>
            </div>
            <div class="account-email">
              {{ account.name }} &lt;{{ account.email }}&gt;
            </div>
          </div>
          <div class="account-actions">
            <button
              v-if="!isCurrentAccount(account)"
              class="btn btn-primary btn-sm"
              @click="handleSwitch(account.alias)"
            >
              切换
            </button>
            <button
              v-if="defaultAlias !== account.alias"
              class="btn btn-secondary btn-sm"
              @click="handleSetDefault(account.alias)"
            >
              设为默认
            </button>
            <button
              class="btn btn-danger btn-sm"
              @click="handleDelete(account.alias)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
