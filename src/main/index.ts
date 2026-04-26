import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell, dialog } from 'electron';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import {
  listAccounts,
  addAccount,
  updateAccount,
  removeAccount,
  setDefaultAccount,
  getDefaultAccount,
  getCurrentGitConfig,
  switchAccount,
  getAccountsByType,
  getAccount,
  bindRepoToAccount,
  unbindRepo,
  listRepos,
  listReposByAccount,
  autoApplyRepoConfig,
  checkRepoConfig,
  getRepoRoot,
  type GitAccount,
  type AccountType,
} from 'git-acct';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    title: 'Git Account Manager',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false,
    icon: join(__dirname, '../../assets/icons/icon.png'),
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (tray) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray(): void {
  const iconPath = join(__dirname, '../../assets/icons/icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  
  updateTrayMenu();
  
  tray.on('double-click', () => {
    mainWindow?.show();
  });
}

function updateTrayMenu(): void {
  if (!tray) return;
  
  const accounts = listAccounts();
  const currentConfig = getCurrentGitConfig();
  const defaultAccount = getDefaultAccount();
  
  const accountMenuItems = accounts.map((account) => {
    const isCurrent = currentConfig.email === account.email && currentConfig.name === account.name;
    const isDefault = defaultAccount?.alias === account.alias;
    
    return {
      label: `${isCurrent ? '● ' : ''}${account.alias}${isDefault ? ' ★' : ''}`,
      click: () => {
        try {
          switchAccount(account.alias, 'global');
          updateTrayMenu();
          mainWindow?.webContents.send('account-changed', account);
        } catch (error) {
          dialog.showErrorBox('Error', (error as Error).message);
        }
      },
    };
  });
  
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open', click: () => mainWindow?.show() },
    { type: 'separator' },
    ...accountMenuItems,
    { type: 'separator' },
    { label: 'Add Account...', click: () => {
      mainWindow?.show();
      mainWindow?.webContents.send('navigate', '/accounts/add');
    }},
    { type: 'separator' },
    { label: 'Quit', click: () => {
      tray?.destroy();
      tray = null;
      app.quit();
    }},
  ]);
  
  tray.setContextMenu(contextMenu);
  tray.setToolTip('Git Account Manager');
}

function setupIpcHandlers(): void {
  ipcMain.handle('get-accounts', () => {
    return listAccounts();
  });

  ipcMain.handle('get-account', (_event, alias: string) => {
    return getAccount(alias);
  });

  ipcMain.handle('add-account', (_event, data: { name: string; email: string; alias: string; type: AccountType; sshKeyPath?: string }) => {
    const account = addAccount(data.name, data.email, data.alias, data.type, data.sshKeyPath);
    updateTrayMenu();
    return account;
  });

  ipcMain.handle('update-account', (_event, alias: string, updates: Partial<Omit<GitAccount, 'alias' | 'createdAt'>>) => {
    const account = updateAccount(alias, updates);
    updateTrayMenu();
    return account;
  });

  ipcMain.handle('remove-account', (_event, alias: string) => {
    removeAccount(alias);
    updateTrayMenu();
  });

  ipcMain.handle('set-default-account', (_event, alias: string) => {
    setDefaultAccount(alias);
    updateTrayMenu();
  });

  ipcMain.handle('get-default-account', () => {
    return getDefaultAccount();
  });

  ipcMain.handle('get-current-git-config', () => {
    return getCurrentGitConfig();
  });

  ipcMain.handle('switch-account', (_event, alias: string, scope: 'global' | 'local') => {
    const account = switchAccount(alias, scope);
    updateTrayMenu();
    mainWindow?.webContents.send('account-changed', account);
    return account;
  });

  ipcMain.handle('get-accounts-by-type', (_event, type: AccountType) => {
    return getAccountsByType(type);
  });

  ipcMain.handle('bind-repo', (_event, repoPath: string, alias: string) => {
    return bindRepoToAccount(repoPath, alias);
  });

  ipcMain.handle('unbind-repo', (_event, repoPath: string) => {
    return unbindRepo(repoPath);
  });

  ipcMain.handle('list-repos', () => {
    return listRepos();
  });

  ipcMain.handle('list-repos-by-account', (_event, alias: string) => {
    return listReposByAccount(alias);
  });

  ipcMain.handle('auto-apply-repo-config', (_event, dir: string) => {
    return autoApplyRepoConfig(dir);
  });

  ipcMain.handle('check-repo-config', (_event, dir: string) => {
    return checkRepoConfig(dir);
  });

  ipcMain.handle('get-repo-root', (_event, dir: string) => {
    return getRepoRoot(dir);
  });

  ipcMain.handle('open-external', (_event, url: string) => {
    shell.openExternal(url);
  });

  ipcMain.handle('select-directory', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      properties: ['openDirectory'],
    });
    return result.filePaths[0] || null;
  });

  ipcMain.handle('get-platform', () => {
    return process.platform;
  });
}

app.whenReady().then(() => {
  setupIpcHandlers();
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
