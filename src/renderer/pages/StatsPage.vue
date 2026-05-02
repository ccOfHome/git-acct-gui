<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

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

const accounts = ref<GitAccount[]>([]);
const repos = ref<RepoConfig[]>([]);
const loading = ref(true);

const loadData = async () => {
  loading.value = true;
  try {
    const [accountList, repoList] = await Promise.all([
      window.electronAPI.getAccounts(),
      window.electronAPI.listRepos(),
    ]);
    accounts.value = accountList;
    repos.value = repoList;
  } catch (error) {
    console.error('Failed to load stats:', error);
  } finally {
    loading.value = false;
  }
};

const stats = computed(() => {
  const totalAccounts = accounts.value.length;
  const totalRepos = repos.value.length;
  const workAccounts = accounts.value.filter((a) => a.type === 'work').length;
  const personalAccounts = accounts.value.filter((a) => a.type === 'personal').length;

  const accountUsage: Record<string, number> = {};
  repos.value.forEach((repo) => {
    accountUsage[repo.accountAlias] = (accountUsage[repo.accountAlias] || 0) + 1;
  });

  const maxUsage = Math.max(...Object.values(accountUsage), 1);

  return {
    totalAccounts,
    totalRepos,
    workAccounts,
    personalAccounts,
    accountUsage,
    maxUsage,
  };
});

const typeStats = computed(() => {
  const result: Record<string, number> = {
    work: 0,
    personal: 0,
    other: 0,
  };

  accounts.value.forEach((account) => {
    result[account.type] = (result[account.type] || 0) + 1;
  });

  return result;
});

const sortedAccountUsage = computed(() => {
  return Object.entries(stats.value.accountUsage)
    .sort(([, a], [, b]) => b - a)
    .map(([alias, count]) => ({
      alias,
      count,
      percentage: (count / stats.value.maxUsage) * 100,
    }));
});

const getRepoCount = (alias: string) => {
  return stats.value.accountUsage[alias] || 0;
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
      <h1 class="page-title">使用统计</h1>
      <p class="page-subtitle">查看 Git 账号使用分布和统计数据</p>
    </div>

    <div v-if="loading" class="empty-state">加载中...</div>

    <template v-else>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">{{ stats.totalAccounts }}</div>
          <div class="stat-label">账号总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.totalRepos }}</div>
          <div class="stat-label">绑定仓库数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.workAccounts }}</div>
          <div class="stat-label">工作账号</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.personalAccounts }}</div>
          <div class="stat-label">个人账号</div>
        </div>
      </div>

      <div class="chart-container">
        <h3 class="chart-title">账号类型分布</h3>
        <div class="bar-chart">
          <div class="bar-item">
            <span class="bar-label">工作</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{
                  width: `${(typeStats.work / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#3b82f6',
                }"
              >
                {{ typeStats.work }}
              </div>
            </div>
            <span class="bar-value">{{ typeStats.work }}</span>
          </div>
          <div class="bar-item">
            <span class="bar-label">个人</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{
                  width: `${(typeStats.personal / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#22c55e',
                }"
              >
                {{ typeStats.personal }}
              </div>
            </div>
            <span class="bar-value">{{ typeStats.personal }}</span>
          </div>
          <div class="bar-item">
            <span class="bar-label">其他</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{
                  width: `${(typeStats.other / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#6b7280',
                }"
              >
                {{ typeStats.other }}
              </div>
            </div>
            <span class="bar-value">{{ typeStats.other }}</span>
          </div>
        </div>
      </div>

      <div class="chart-container">
        <h3 class="chart-title">仓库绑定分布</h3>
        <div v-if="sortedAccountUsage.length === 0" class="empty-state" style="padding: 24px;">
          <div class="empty-description">暂无绑定数据</div>
        </div>
        <div v-else class="bar-chart">
          <div v-for="item in sortedAccountUsage" :key="item.alias" class="bar-item">
            <span class="bar-label">{{ item.alias }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: `${item.percentage}%` }">
                {{ item.count }}
              </div>
            </div>
            <span class="bar-value">{{ item.count }}</span>
          </div>
        </div>
      </div>

      <div class="chart-container">
        <h3 class="chart-title">账号详情</h3>
        <div class="account-list">
          <div v-for="account in accounts" :key="account.alias" class="account-item">
            <div class="account-avatar">
              {{ account.alias.charAt(0).toUpperCase() }}
            </div>
            <div class="account-info">
              <div class="account-alias">
                {{ account.alias }}
                <span class="account-type" :class="`type-${account.type}`">
                  {{ getTypeLabel(account.type) }}
                </span>
              </div>
              <div class="account-email">
                {{ account.name }} &lt;{{ account.email }}&gt;
              </div>
            </div>
            <div class="repo-count">
              <div class="repo-count-value">{{ getRepoCount(account.alias) }}</div>
              <div class="repo-count-label">绑定仓库</div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.repo-count {
  text-align: right;
}

.repo-count-value {
  font-weight: 600;
  font-size: 18px;
}

.repo-count-label {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
