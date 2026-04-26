import { contextBridge, ipcRenderer } from 'electron';
import type { GitAccount, AccountType, RepoConfig, RepoStatus, CurrentGitConfig } from 'git-acct';

export interface ElectronAPI {
  getAccounts: () => Promise<GitAccount[]>;
  getAccount: (alias: string) => Promise<GitAccount | undefined>;
  addAccount: (data: { name: string; email: string; alias: string; type: AccountType; sshKeyPath?: string }) => Promise<GitAccount>;
  updateAccount: (alias: string, updates: Partial<Omit<GitAccount, 'alias' | 'createdAt'>>) => Promise<GitAccount>;
  removeAccount: (alias: string) => Promise<void>;
  setDefaultAccount: (alias: string) => Promise<void>;
  getDefaultAccount: () => Promise<GitAccount | undefined>;
  getCurrentGitConfig: () => Promise<CurrentGitConfig>;
  switchAccount: (alias: string, scope: 'global' | 'local') => Promise<GitAccount>;
  getAccountsByType: (type: AccountType) => Promise<GitAccount[]>;
  bindRepo: (repoPath: string, alias: string) => Promise<RepoConfig>;
  unbindRepo: (repoPath: string) => Promise<void>;
  listRepos: () => Promise<RepoConfig[]>;
  listReposByAccount: (alias: string) => Promise<RepoConfig[]>;
  autoApplyRepoConfig: (dir: string) => Promise<GitAccount | null>;
  checkRepoConfig: (dir: string) => Promise<RepoStatus>;
  getRepoRoot: (dir: string) => Promise<string | null>;
  openExternal: (url: string) => Promise<void>;
  selectDirectory: () => Promise<string | null>;
  getPlatform: () => Promise<string>;
  onAccountChanged: (callback: (account: GitAccount) => void) => () => void;
  onNavigate: (callback: (path: string) => void) => () => void;
}

const electronAPI: ElectronAPI = {
  getAccounts: () => ipcRenderer.invoke('get-accounts'),
  getAccount: (alias) => ipcRenderer.invoke('get-account', alias),
  addAccount: (data) => ipcRenderer.invoke('add-account', data),
  updateAccount: (alias, updates) => ipcRenderer.invoke('update-account', alias, updates),
  removeAccount: (alias) => ipcRenderer.invoke('remove-account', alias),
  setDefaultAccount: (alias) => ipcRenderer.invoke('set-default-account', alias),
  getDefaultAccount: () => ipcRenderer.invoke('get-default-account'),
  getCurrentGitConfig: () => ipcRenderer.invoke('get-current-git-config'),
  switchAccount: (alias, scope) => ipcRenderer.invoke('switch-account', alias, scope),
  getAccountsByType: (type) => ipcRenderer.invoke('get-accounts-by-type', type),
  bindRepo: (repoPath, alias) => ipcRenderer.invoke('bind-repo', repoPath, alias),
  unbindRepo: (repoPath) => ipcRenderer.invoke('unbind-repo', repoPath),
  listRepos: () => ipcRenderer.invoke('list-repos'),
  listReposByAccount: (alias) => ipcRenderer.invoke('list-repos-by-account', alias),
  autoApplyRepoConfig: (dir) => ipcRenderer.invoke('auto-apply-repo-config', dir),
  checkRepoConfig: (dir) => ipcRenderer.invoke('check-repo-config', dir),
  getRepoRoot: (dir) => ipcRenderer.invoke('get-repo-root', dir),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  getPlatform: () => ipcRenderer.invoke('get-platform'),
  onAccountChanged: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, account: GitAccount) => callback(account);
    ipcRenderer.on('account-changed', handler);
    return () => ipcRenderer.removeListener('account-changed', handler);
  },
  onNavigate: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, path: string) => callback(path);
    ipcRenderer.on('navigate', handler);
    return () => ipcRenderer.removeListener('navigate', handler);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
