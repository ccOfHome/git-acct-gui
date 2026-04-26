import React, { useState, useEffect } from 'react';

const SettingsPage: React.FC = () => {
  const [platform, setPlatform] = useState<string>('');
  const version = '0.1.0';

  useEffect(() => {
    loadPlatform();
  }, []);

  const loadPlatform = async () => {
    const p = await window.electronAPI.getPlatform();
    setPlatform(p);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">设置</h1>
        <p className="page-subtitle">应用程序设置和关于信息</p>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '16px' }}>关于</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>应用名称</span>
            <span>Git Account Manager</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>版本</span>
            <span>v{version}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>操作系统</span>
            <span>
              {platform === 'darwin' ? 'macOS' : platform === 'win32' ? 'Windows' : 'Linux'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>作者</span>
            <span>ccOfHome</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '16px' }}>功能说明</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div>
            <h4 style={{ marginBottom: '4px' }}>系统托盘</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              应用关闭后会最小化到系统托盘，双击托盘图标可重新打开窗口。右键托盘图标可快速切换账号。
            </p>
          </div>
          <div>
            <h4 style={{ marginBottom: '4px' }}>账号管理</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              支持添加、编辑、删除 Git 账号，可设置默认账号。切换账号会修改全局 Git 配置。
            </p>
          </div>
          <div>
            <h4 style={{ marginBottom: '4px' }}>仓库绑定</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              为不同仓库绑定不同账号，进入仓库目录后可自动应用对应账号配置。
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '16px' }}>快捷键</h2>
        <div style={{ display: 'grid', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>关闭窗口</span>
            <span style={{ fontFamily: 'monospace' }}>Cmd+W / Ctrl+W</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>退出应用</span>
            <span style={{ fontFamily: 'monospace' }}>Cmd+Q / Alt+F4</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '16px' }}>相关链接</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            className="btn btn-secondary"
            onClick={() => window.electronAPI.openExternal('https://github.com/ccOfHome/git-account-manager')}
          >
            GitHub
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => window.electronAPI.openExternal('https://www.npmjs.com/package/git-acct')}
          >
            NPM
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
