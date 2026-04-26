import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AccountType } from 'git-acct';

interface AddAccountPageProps {
  onAccountAdded: () => void;
}

const AddAccountPage: React.FC<AddAccountPageProps> = ({ onAccountAdded }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    alias: '',
    name: '',
    email: '',
    type: 'other' as AccountType,
    sshKeyPath: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (name === 'alias') {
      const lowerAlias = value.toLowerCase();
      let type: AccountType = 'other';
      if (lowerAlias.includes('work') || lowerAlias.includes('公司') || lowerAlias.includes('工作')) {
        type = 'work';
      } else if (lowerAlias.includes('personal') || lowerAlias.includes('个人') || lowerAlias.includes('私有')) {
        type = 'personal';
      }
      setFormData((prev) => ({ ...prev, type }));
    }
  };

  const handleSelectDirectory = async () => {
    const path = await window.electronAPI.selectDirectory();
    if (path) {
      setFormData((prev) => ({ ...prev, sshKeyPath: path }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.alias.trim()) {
      setError('请输入账号别名');
      return;
    }
    if (!formData.name.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!formData.email.trim()) {
      setError('请输入邮箱');
      return;
    }

    setLoading(true);
    try {
      await window.electronAPI.addAccount({
        name: formData.name.trim(),
        email: formData.email.trim(),
        alias: formData.alias.trim(),
        type: formData.type,
        sshKeyPath: formData.sshKeyPath.trim() || undefined,
      });
      onAccountAdded();
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">添加账号</h1>
        <p className="page-subtitle">添加一个新的 Git 账号</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ color: 'var(--danger-color)', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">账号别名 *</label>
            <input
              type="text"
              name="alias"
              className="form-input"
              value={formData.alias}
              onChange={handleChange}
              placeholder="例如: work, personal"
            />
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              推荐使用 work/personal 区分工作和个人账号
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">用户名 *</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                placeholder="Git 用户名"
              />
            </div>
            <div className="form-group">
              <label className="form-label">邮箱 *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                placeholder="Git 邮箱"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">账号类型</label>
            <select
              name="type"
              className="form-select"
              value={formData.type}
              onChange={handleChange}
            >
              <option value="work">工作</option>
              <option value="personal">个人</option>
              <option value="other">其他</option>
            </select>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              根据别名自动检测，可手动修改
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">SSH 密钥路径 (可选)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                name="sshKeyPath"
                className="form-input"
                value={formData.sshKeyPath}
                onChange={handleChange}
                placeholder="例如: ~/.ssh/id_ed25519_work"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSelectDirectory}
              >
                浏览
              </button>
            </div>
          </div>

          <div className="divider" />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
            >
              取消
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAccountPage;
