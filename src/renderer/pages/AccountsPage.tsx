import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GitAccount, CurrentGitConfig } from 'git-acct';

interface AccountsPageProps {
  onAccountChange: () => void;
}

const AccountsPage: React.FC<AccountsPageProps> = ({ onAccountChange }) => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<GitAccount[]>([]);
  const [currentConfig, setCurrentConfig] = useState<CurrentGitConfig | null>(null);
  const [defaultAlias, setDefaultAlias] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [accountList, config, defaultAcct] = await Promise.all([
        window.electronAPI.getAccounts(),
        window.electronAPI.getCurrentGitConfig(),
        window.electronAPI.getDefaultAccount(),
      ]);
      setAccounts(accountList);
      setCurrentConfig(config);
      setDefaultAlias(defaultAcct?.alias);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitch = async (alias: string) => {
    try {
      await window.electronAPI.switchAccount(alias, 'global');
      const config = await window.electronAPI.getCurrentGitConfig();
      setCurrentConfig(config);
      onAccountChange();
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleSetDefault = async (alias: string) => {
    try {
      await window.electronAPI.setDefaultAccount(alias);
      setDefaultAlias(alias);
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
      onAccountChange();
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const isCurrentAccount = (account: GitAccount) => {
    return currentConfig?.email === account.email && currentConfig?.name === account.name;
  };

  const getTypeClass = (type: string) => {
    switch (type) {
      case 'work': return 'type-work';
      case 'personal': return 'type-personal';
      default: return 'type-other';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'work': return '工作';
      case 'personal': return '个人';
      default: return '其他';
    }
  };

  if (loading) {
    return <div className="empty-state">加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">账号管理</h1>
        <p className="page-subtitle">管理您的 Git 账号，快速切换全局配置</p>
      </div>

      {currentConfig && (
        <div className="current-account-banner">
          <div className="current-account-info">
            <h3>当前全局账号</h3>
            <h2>{currentConfig.name}</h2>
            <p>{currentConfig.email}</p>
          </div>
          <div className="quick-switch">
            {accounts.slice(0, 3).map((account) => (
              <button
                key={account.alias}
                className={`quick-switch-btn ${isCurrentAccount(account) ? 'active' : ''}`}
                onClick={() => handleSwitch(account.alias)}
              >
                {account.alias}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">账号列表 ({accounts.length})</h2>
          <button className="btn btn-primary" onClick={() => navigate('/accounts/add')}>
            + 添加账号
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👤</div>
            <div className="empty-title">暂无账号</div>
            <div className="empty-description">添加您的第一个 Git 账号开始使用</div>
            <button className="btn btn-primary" onClick={() => navigate('/accounts/add')}>
              添加账号
            </button>
          </div>
        ) : (
          <div className="account-list">
            {accounts.map((account) => (
              <div
                key={account.alias}
                className={`account-item ${isCurrentAccount(account) ? 'current' : ''}`}
              >
                <div className="account-avatar">
                  {account.alias.charAt(0).toUpperCase()}
                </div>
                <div className="account-info">
                  <div className="account-alias">
                    {account.alias}
                    {isCurrentAccount(account) && (
                      <span className="badge badge-current">当前</span>
                    )}
                    {defaultAlias === account.alias && (
                      <span className="badge badge-default">默认</span>
                    )}
                    <span className={`account-type ${getTypeClass(account.type)}`}>
                      {getTypeLabel(account.type)}
                    </span>
                  </div>
                  <div className="account-email">
                    {account.name} &lt;{account.email}&gt;
                  </div>
                </div>
                <div className="account-actions">
                  {!isCurrentAccount(account) && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSwitch(account.alias)}
                    >
                      切换
                    </button>
                  )}
                  {defaultAlias !== account.alias && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSetDefault(account.alias)}
                    >
                      设为默认
                    </button>
                  )}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(account.alias)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountsPage;
