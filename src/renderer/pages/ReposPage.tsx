import React, { useState, useEffect } from 'react';
import type { RepoConfig, GitAccount } from 'git-acct';

const ReposPage: React.FC = () => {
  const [repos, setRepos] = useState<RepoConfig[]>([]);
  const [accounts, setAccounts] = useState<GitAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPath, setSelectedPath] = useState('');
  const [selectedAlias, setSelectedAlias] = useState('');
  const [showBindModal, setShowBindModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [repoList, accountList] = await Promise.all([
        window.electronAPI.listRepos(),
        window.electronAPI.getAccounts(),
      ]);
      setRepos(repoList);
      setAccounts(accountList);
    } catch (error) {
      console.error('Failed to load repos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDirectory = async () => {
    const path = await window.electronAPI.selectDirectory();
    if (path) {
      setSelectedPath(path);
      const root = await window.electronAPI.getRepoRoot(path);
      if (root) {
        setSelectedPath(root);
      }
    }
  };

  const handleBind = async () => {
    if (!selectedPath || !selectedAlias) {
      alert('请选择仓库路径和账号');
      return;
    }

    try {
      await window.electronAPI.bindRepo(selectedPath, selectedAlias);
      setShowBindModal(false);
      setSelectedPath('');
      setSelectedAlias('');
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
    return accounts.find((a) => a.alias === alias);
  };

  if (loading) {
    return <div className="empty-state">加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">仓库绑定</h1>
        <p className="page-subtitle">为不同仓库绑定不同的 Git 账号</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">已绑定仓库 ({repos.length})</h2>
          <button className="btn btn-primary" onClick={() => setShowBindModal(true)}>
            + 绑定仓库
          </button>
        </div>

        {repos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <div className="empty-title">暂无绑定仓库</div>
            <div className="empty-description">绑定仓库后，进入该仓库目录时会自动应用对应账号</div>
            <button className="btn btn-primary" onClick={() => setShowBindModal(true)}>
              绑定仓库
            </button>
          </div>
        ) : (
          <div className="repo-list">
            {repos.map((repo) => {
              const account = getAccountByAlias(repo.accountAlias);
              return (
                <div key={repo.path} className="repo-item">
                  <div className="repo-icon">📁</div>
                  <div className="repo-info">
                    <div className="repo-name">
                      {repo.path.split('/').pop() || repo.path}
                    </div>
                    <div className="repo-path">{repo.path}</div>
                  </div>
                  <div className="repo-account">
                    {account ? (
                      <>
                        {account.alias} ({account.email})
                      </>
                    ) : (
                      <span style={{ color: 'var(--danger-color)' }}>
                        账号已删除
                      </span>
                    )}
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleUnbind(repo.path)}
                    style={{ marginLeft: '12px' }}
                  >
                    解绑
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showBindModal && (
        <div className="modal-overlay" onClick={() => setShowBindModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">绑定仓库</h3>
              <button className="modal-close" onClick={() => setShowBindModal(false)}>
                ×
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">仓库路径</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  value={selectedPath}
                  onChange={(e) => setSelectedPath(e.target.value)}
                  placeholder="选择或输入仓库路径"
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

            <div className="form-group">
              <label className="form-label">绑定账号</label>
              <select
                className="form-select"
                value={selectedAlias}
                onChange={(e) => setSelectedAlias(e.target.value)}
              >
                <option value="">选择账号</option>
                {accounts.map((account) => (
                  <option key={account.alias} value={account.alias}>
                    {account.alias} - {account.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowBindModal(false)}
              >
                取消
              </button>
              <button className="btn btn-primary" onClick={handleBind}>
                绑定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReposPage;
