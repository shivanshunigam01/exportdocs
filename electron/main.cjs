const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !app.isPackaged;
let win;

function getDataDir() {
  const dir = path.join(app.getPath('userData'), 'data');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function getStoreFile() { return path.join(getDataDir(), 'store.json'); }
function readStore() {
  try { return JSON.parse(fs.readFileSync(getStoreFile(), 'utf8')); }
  catch { return { history: [], settings: {}, counter: 1000 }; }
}
function writeStore(s) { fs.writeFileSync(getStoreFile(), JSON.stringify(s, null, 2)); }

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1100, minHeight: 700,
    backgroundColor: '#0b1020',
    title: 'ExportDocs Pro',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    autoHideMenuBar: true,
  });
  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

// IPC
ipcMain.handle('store:get', () => readStore());
ipcMain.handle('store:set', (_e, data) => { writeStore(data); return true; });

ipcMain.handle('dialog:openFile', async (_e, filters) => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: filters || [] });
  if (r.canceled || !r.filePaths[0]) return null;
  const buf = fs.readFileSync(r.filePaths[0]);
  return { path: r.filePaths[0], name: path.basename(r.filePaths[0]), data: buf.toString('base64') };
});

ipcMain.handle('dialog:openFolder', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});

ipcMain.handle('file:saveBinary', async (_e, { defaultName, data, filters }) => {
  const s = readStore();
  let outPath;
  if (s.settings && s.settings.exportFolder) {
    outPath = path.join(s.settings.exportFolder, defaultName);
  } else {
    const r = await dialog.showSaveDialog(win, { defaultPath: defaultName, filters: filters || [] });
    if (r.canceled) return null;
    outPath = r.filePath;
  }
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  return outPath;
});

ipcMain.handle('file:saveDocument', async (_e, { docId, kind, ext, data }) => {
  const docDir = path.join(getDataDir(), 'documents', docId);
  if (!fs.existsSync(docDir)) fs.mkdirSync(docDir, { recursive: true });
  const out = path.join(docDir, `${kind}.${ext}`);
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  return out;
});

ipcMain.handle('file:read', async (_e, p) => {
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p).toString('base64');
});

ipcMain.handle('shell:open', async (_e, p) => { await shell.openPath(p); });
ipcMain.handle('shell:showItemInFolder', async (_e, p) => { shell.showItemInFolder(p); });

ipcMain.handle('app:getVersion', () => app.getVersion());
