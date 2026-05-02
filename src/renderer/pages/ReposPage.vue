<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface GitAccount {
  name: string;
  email: string;
  alias: string;
  type: 'work' | 'personal' | 'other';
  sshKeyPath?: string;
  createdAt: string;
  updatedAt: string;
}

interface RepoConfig {
  path: string;
  accountAlias: string;
  createdAt: string;
}

const repos = ref<RepoConfig[]>([]);
const accounts = ref<GitAccount[]>([]);
const loading = ref(true);
const selectedPath = ref('');
const selectedAlias = ref('');
const showBindModal = ref(false);

const loadData = async () => {
  loading.value = true;
  try {
    const [repoList, accountList] = await Promise.all([
      window.electronAPI.listRepos(),
      window.electronAPI.getAccounts(),
    ]);
    repos.value = repoList;
    accounts.value = accountList;
  } catch (error) {
    console.error('Failed to load repos:', error);
  } finally {
    loading.value = false;
  }
};

const handleSelectDirectory = async () => {
  const path = await window.electronAPI.selectDirectory();
  if (path) {
    selectedPath.value = path;
    const root = await window.electronAPI.getRepoRoot(path);
    if (root) {
      selectedPath.value = root;
    }
  }
};

const handleBind = async () => {
  if (!selectedPath.value || !selectedAlias.value) {
    alert('请选择仓库路径和账号');
    return;
  }

  try {
    await window.electronAPI.bindRepo(selectedPath.value, selectedAlias.value);
    showBindModal.value = false;
    selectedPath.value = '';
    selectedAlias.value = '';
    loadData();
  } catch (error) {
    alert((error as Error).message);
  }
};

const handleUnbind = async (path: string) => {
  if (!confirm('确定要解除绑定吗？')) {
    return;
  }

  try {
    await window.electronAPI.unbindRepo(path);
    loadData();
  } catch (error) {
    alert((error as Error).message);
  }
};

const getAccountByAlias = (alias: string) => {
  return accounts.value.find((a) => a.alias === alias);
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">仓库绑定</h1>
      <p class="page-subtitle">为不同仓库绑定不同的 Git 账号</p>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">已绑定仓库 ({{ repos.length }})</h2>
        <button class="btn btn-primary" @click="showBindModal = true">
          + 绑定仓库
        </button>
      </div>

      <div v-if="loading" class="empty-state">加载中...</div>

      <div v-else-if="repos.length === 0" class="empty-state">
        <div class="empty-icon">📁</div>
        <div class="empty-title">暂无绑定仓库</div>
        <div class="empty-description">绑定仓库后，进入该仓库目录时会自动应用对应账号</div>
        <button class="btn btn-primary" @click="showBindModal = true">
          绑定仓库
        </button>
      </div>

      <div v-else class="repo-list">
        <div v-for="repo in repos" :key="repo.path" class="repo-item">
          <div class="repo-icon">📁</div>
          <div class="repo-info">
            <div class="repo-name">
              {{ repo.path.split('/').pop() || repo.path }}
            </div>
            <div class="repo-path">{{ repo.path }}</div>
          </div>
          <div class="repo-account">
            <template v-if="getAccountByAlias(repo.accountAlias)">
              {{ getAccountByAlias(repo.accountAlias)?.alias }} ({{ getAccountByAlias(repo.accountAlias)?.email }})
            </template>
            <span v-else class="error-text">账号已删除</span>
          </div>
          <button class="btn btn-danger btn-sm" @click="handleUnbind(repo.path)">
            解绑
          </button>
        </div>
      </div>
    </div>

    <div v-if="showBindModal" class="modal-overlay" @click="showBindModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">绑定仓库</h3>
          <button class="modal-close" @click="showBindModal = false">×</button>
        </div>

        <div class="form-group">
          <label class="form-label">仓库路径</label>
          <div class="form-input-group">
            <input
              type="text"
              class="form-input"
              v-model="selectedPath"
              placeholder="选择或输入仓库路径"
            />
            <button type="button" class="btn btn-secondary" @click="handleSelectDirectory">
              浏览
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">绑定账号</label>
          <select class="form-select" v-model="selectedAlias">
            <option value="">选择账号</option>
            <option v-for="account in accounts" :key="account.alias" :value="account.alias">
              {{ account.alias }} - {{ account.email }}
            </option>
          </select>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showBindModal = false">
            取消
          </button>
          <button class="btn btn-primary" @click="handleBind">
            绑定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-input-group {
  display: flex;
  gap: 8px;
}

.form-input-group .form-input {
  flex: 1;
}

.error-text {
  color: var(--danger-color);
}
</style>
