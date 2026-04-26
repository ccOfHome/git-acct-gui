import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import AccountsPage from './pages/AccountsPage';
import AddAccountPage from './pages/AddAccountPage';
import ReposPage from './pages/ReposPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';
import type { GitAccount } from 'git-acct';

const App: React.FC = () => {
  const navigate = useNavigate();
  const [currentAccount, setCurrentAccount] = useState<GitAccount | null>(null);

  useEffect(() => {
    loadCurrentAccount();
    
    const unsubscribe = window.electronAPI.onAccountChanged((account) => {
      setCurrentAccount(account);
    });

    const unsubscribeNav = window.electronAPI.onNavigate((path) => {
      navigate(path);
    });

    return () => {
      unsubscribe();
      unsubscribeNav();
    };
  }, [navigate]);

  const loadCurrentAccount = async () => {
    try {
      const config = await window.electronAPI.getCurrentGitConfig();
      const accounts = await window.electronAPI.getAccounts();
      const current = accounts.find(a => a.email === config.email && a.name === config.name);
      setCurrentAccount(current || null);
    } catch {
      setCurrentAccount(null);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">Git Account Manager</h1>
        </div>
        <nav className="sidebar-nav">
          <NavLink 
            to="/" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">👤</span>
            账号管理
          </NavLink>
          <NavLink 
            to="/repos" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">📁</span>
            仓库绑定
          </NavLink>
          <NavLink 
            to="/stats" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">📊</span>
            使用统计
          </NavLink>
          <NavLink 
            to="/settings" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">⚙️</span>
            设置
          </NavLink>
        </nav>
        {currentAccount && (
          <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              当前账号
            </div>
            <div style={{ fontWeight: '500' }}>{currentAccount.alias}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {currentAccount.email}
            </div>
          </div>
        )}
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<AccountsPage onAccountChange={loadCurrentAccount} />} />
          <Route path="/accounts/add" element={<AddAccountPage onAccountAdded={loadCurrentAccount} />} />
          <Route path="/repos" element={<ReposPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
