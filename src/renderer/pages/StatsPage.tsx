import React, { useState, useEffect } from 'react';
import type { GitAccount, RepoConfig } from 'git-acct';

const StatsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<GitAccount[]>([]);
  const [repos, setRepos] = useState<RepoConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [accountList, repoList] = await Promise.all([
        window.electronAPI.getAccounts(),
        window.electronAPI.listRepos(),
      ]);
      setAccounts(accountList);
      setRepos(repoList);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStats = () => {
    const totalAccounts = accounts.length;
    const totalRepos = repos.length;
    const workAccounts = accounts.filter((a) => a.type === 'work').length;
    const personalAccounts = accounts.filter((a) => a.type === 'personal').length;

    const accountUsage: Record<string, number> = {};
    repos.forEach((repo) => {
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
  };

  const getTypeStats = () => {
    const typeStats: Record<string, number> = {
      work: 0,
      personal: 0,
      other: 0,
    };

    accounts.forEach((account) => {
      typeStats[account.type] = (typeStats[account.type] || 0) + 1;
    });

    return typeStats;
  };

  if (loading) {
    return <div className="empty-state">加载中...</div>;
  }

  const stats = getStats();
  const typeStats = getTypeStats();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">使用统计</h1>
        <p className="page-subtitle">查看 Git 账号使用分布和统计数据</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalAccounts}</div>
          <div className="stat-label">账号总数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalRepos}</div>
          <div className="stat-label">绑定仓库数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.workAccounts}</div>
          <div className="stat-label">工作账号</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.personalAccounts}</div>
          <div className="stat-label">个人账号</div>
        </div>
      </div>

      <div className="chart-container">
        <h3 className="chart-title">账号类型分布</h3>
        <div className="bar-chart">
          <div className="bar-item">
            <span className="bar-label">工作</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${(typeStats.work / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#3b82f6',
                }}
              >
                {typeStats.work}
              </div>
            </div>
            <span className="bar-value">{typeStats.work}</span>
          </div>
          <div className="bar-item">
            <span className="bar-label">个人</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${(typeStats.personal / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#22c55e',
                }}
              >
                {typeStats.personal}
              </div>
            </div>
            <span className="bar-value">{typeStats.personal}</span>
          </div>
          <div className="bar-item">
            <span className="bar-label">其他</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${(typeStats.other / Math.max(stats.totalAccounts, 1)) * 100}%`,
                  background: '#6b7280',
                }}
              >
                {typeStats.other}
              </div>
            </div>
            <span className="bar-value">{typeStats.other}</span>
          </div>
        </div>
      </div>

      <div className="chart-container">
        <h3 className="chart-title">仓库绑定分布</h3>
        {Object.keys(stats.accountUsage).length === 0 ? (
          <div className="empty-state" style={{ padding: '24px' }}>
            <div className="empty-description">暂无绑定数据</div>
          </div>
        ) : (
          <div className="bar-chart">
            {Object.entries(stats.accountUsage)
              .sort(([, a], [, b]) => b - a)
              .map(([alias, count]) => {
                const percentage = (count / stats.maxUsage) * 100;
                return (
                  <div key={alias} className="bar-item">
                    <span className="bar-label">{alias}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${percentage}%` }}
                      >
                        {count}
                      </div>
                    </div>
                    <span className="bar-value">{count}</span>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      <div className="chart-container">
        <h3 className="chart-title">账号详情</h3>
        <div className="account-list">
          {accounts.map((account) => {
            const repoCount = stats.accountUsage[account.alias] || 0;
            return (
              <div key={account.alias} className="account-item">
                <div className="account-avatar">
                  {account.alias.charAt(0).toUpperCase()}
                </div>
                <div className="account-info">
                  <div className="account-alias">
                    {account.alias}
                    <span className={`account-type type-${account.type}`}>
                      {account.type === 'work' ? '工作' : account.type === 'personal' ? '个人' : '其他'}
                    </span>
                  </div>
                  <div className="account-email">
                    {account.name} &lt;{account.email}&gt;
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '600', fontSize: '18px' }}>{repoCount}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    绑定仓库
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StatsPage;
