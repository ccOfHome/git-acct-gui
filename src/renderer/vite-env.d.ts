/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

interface ElectronAPI {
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

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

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

interface CurrentGitConfig {
  name: string;
  email: string;
}

interface RepoStatus {
  isRepo: boolean;
  repoPath: string | null;
  repoName: string | null;
  boundAccount: GitAccount | null;
  currentLocalConfig: { name: string; email: string } | null;
  currentGlobalConfig: { name: string; email: string };
  isSynced: boolean;
}

type AccountType = 'work' | 'personal' | 'other';

export {};
