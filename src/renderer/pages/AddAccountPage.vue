<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';

type AccountType = 'work' | 'personal' | 'other';

const emit = defineEmits<{
  (e: 'account-changed'): void;
}>();

const router = useRouter();
const formData = ref({
  alias: '',
  name: '',
  email: '',
  type: 'other' as AccountType,
  sshKeyPath: '',
});
const error = ref('');
const loading = ref(false);

watch(() => formData.value.alias, (value) => {
  const lowerAlias = value.toLowerCase();
  let type: AccountType = 'other';
  if (lowerAlias.includes('work') || lowerAlias.includes('公司') || lowerAlias.includes('工作')) {
    type = 'work';
  } else if (lowerAlias.includes('personal') || lowerAlias.includes('个人') || lowerAlias.includes('私有')) {
    type = 'personal';
  }
  formData.value.type = type;
});

const handleSelectDirectory = async () => {
  const path = await window.electronAPI.selectDirectory();
  if (path) {
    formData.value.sshKeyPath = path;
  }
};

const handleSubmit = async (e: Event) => {
  e.preventDefault();
  error.value = '';

  if (!formData.value.alias.trim()) {
    error.value = '请输入账号别名';
    return;
  }
  if (!formData.value.name.trim()) {
    error.value = '请输入用户名';
    return;
  }
  if (!formData.value.email.trim()) {
    error.value = '请输入邮箱';
    return;
  }

  loading.value = true;
  try {
    await window.electronAPI.addAccount({
      name: formData.value.name.trim(),
      email: formData.value.email.trim(),
      alias: formData.value.alias.trim(),
      type: formData.value.type,
      sshKeyPath: formData.value.sshKeyPath.trim() || undefined,
    });
    emit('account-changed');
    router.push('/');
  } catch (err) {
    error.value = (err as Error).message;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">添加账号</h1>
      <p class="page-subtitle">添加一个新的 Git 账号</p>
    </div>

    <div class="card">
      <form @submit="handleSubmit">
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <div class="form-group">
          <label class="form-label">账号别名 *</label>
          <input
            type="text"
            class="form-input"
            v-model="formData.alias"
            placeholder="例如: work, personal"
          />
          <div class="form-hint">推荐使用 work/personal 区分工作和个人账号</div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">用户名 *</label>
            <input
              type="text"
              class="form-input"
              v-model="formData.name"
              placeholder="Git 用户名"
            />
          </div>
          <div class="form-group">
            <label class="form-label">邮箱 *</label>
            <input
              type="email"
              class="form-input"
              v-model="formData.email"
              placeholder="Git 邮箱"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">账号类型</label>
          <select class="form-select" v-model="formData.type">
            <option value="work">工作</option>
            <option value="personal">个人</option>
            <option value="other">其他</option>
          </select>
          <div class="form-hint">根据别名自动检测，可手动修改</div>
        </div>

        <div class="form-group">
          <label class="form-label">SSH 密钥路径 (可选)</label>
          <div class="form-input-group">
            <input
              type="text"
              class="form-input"
              v-model="formData.sshKeyPath"
              placeholder="例如: ~/.ssh/id_ed25519_work"
            />
            <button type="button" class="btn btn-secondary" @click="handleSelectDirectory">
              浏览
            </button>
          </div>
        </div>

        <div class="divider" />

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="router.push('/')">
            取消
          </button>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? '保存中...' : '保存' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.error-message {
  color: var(--danger-color);
  margin-bottom: 16px;
}

.form-hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.form-input-group {
  display: flex;
  gap: 8px;
}

.form-input-group .form-input {
  flex: 1;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>
