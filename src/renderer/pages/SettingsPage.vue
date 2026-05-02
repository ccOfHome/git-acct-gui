<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';

const platform = ref('');
const version = '0.1.0';

const platformLabel = computed(() => {
  if (platform.value === 'darwin') return 'macOS';
  if (platform.value === 'win32') return 'Windows';
  return 'Linux';
});

const loadPlatform = async () => {
  const p = await window.electronAPI.getPlatform();
  platform.value = p;
};

const openExternal = (url: string) => {
  window.electronAPI.openExternal(url);
};

onMounted(() => {
  loadPlatform();
});
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">设置</h1>
      <p class="page-subtitle">应用程序设置和关于信息</p>
    </div>

    <div class="card">
      <h2 class="card-title">关于</h2>
      <div class="info-list">
        <div class="info-row">
          <span class="info-label">应用名称</span>
          <span>Git Account Manager</span>
        </div>
        <div class="info-row">
          <span class="info-label">版本</span>
          <span>v{{ version }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">操作系统</span>
          <span>{{ platformLabel }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">作者</span>
          <span>ccOfHome</span>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 class="card-title">功能说明</h2>
      <div class="feature-list">
        <div class="feature-item">
          <h4>系统托盘</h4>
          <p>应用关闭后会最小化到系统托盘，双击托盘图标可重新打开窗口。右键托盘图标可快速切换账号。</p>
        </div>
        <div class="feature-item">
          <h4>账号管理</h4>
          <p>支持添加、编辑、删除 Git 账号，可设置默认账号。切换账号会修改全局 Git 配置。</p>
        </div>
        <div class="feature-item">
          <h4>仓库绑定</h4>
          <p>为不同仓库绑定不同账号，进入仓库目录后可自动应用对应账号配置。</p>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 class="card-title">快捷键</h2>
      <div class="shortcut-list">
        <div class="shortcut-row">
          <span class="shortcut-label">关闭窗口</span>
          <span class="shortcut-key">Cmd+W / Ctrl+W</span>
        </div>
        <div class="shortcut-row">
          <span class="shortcut-label">退出应用</span>
          <span class="shortcut-key">Cmd+Q / Alt+F4</span>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 class="card-title">相关链接</h2>
      <div class="link-buttons">
        <button
          class="btn btn-secondary"
          @click="openExternal('https://github.com/ccOfHome/git-account-manager')"
        >
          GitHub
        </button>
        <button
          class="btn btn-secondary"
          @click="openExternal('https://www.npmjs.com/package/git-acct')"
        >
          NPM
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-title {
  margin-bottom: 16px;
}

.info-list {
  display: grid;
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
}

.info-label {
  color: var(--text-secondary);
}

.feature-list {
  display: grid;
  gap: 12px;
}

.feature-item h4 {
  margin-bottom: 4px;
}

.feature-item p {
  color: var(--text-secondary);
  font-size: 14px;
}

.shortcut-list {
  display: grid;
  gap: 8px;
}

.shortcut-row {
  display: flex;
  justify-content: space-between;
}

.shortcut-label {
  color: var(--text-secondary);
}

.shortcut-key {
  font-family: monospace;
}

.link-buttons {
  display: flex;
  gap: 12px;
}
</style>
