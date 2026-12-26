'use strict';
const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, session, shell } = require('electron');
const fs = require('fs'), fsp = fs.promises, path = require('path');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);
// Daten aus der Zeit vor der Umbenennung des Programms einmalig übernehmen
const oldData = path.join(app.getPath('appData'), 'PS5-Bibliothek');
if (!fs.existsSync(path.join(app.getPath('userData'), 'ordner.json')) && fs.existsSync(path.join(oldData, 'ordner.json'))) {
  try { fs.cpSync(oldData, app.getPath('userData'), { recursive: true, filter: f => !/Singleton/.test(path.basename(f)) }); } catch {}
}
if (!app.requestSingleInstanceLock()) app.quit();

let win, allowed = [];
const store = () => path.join(app.getPath('userData'), 'ordner.json');
// Gelesen wird nur in Ordnern, die der Benutzer selbst ausgewählt hat.
function check(p) {
  p = path.resolve(String(p));
  if (!allowed.some(r => p === r || p.startsWith(r.replace(/\/$/, '') + '/'))) throw new Error('Ordner nicht freigegeben');
  return p;
}
ipcMain.handle('pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Ordner mit Sicherheitskopien wählen', properties: ['openDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  const p = path.resolve(r.filePaths[0]);
  if (!allowed.includes(p)) { allowed.push(p); await fsp.writeFile(store(), JSON.stringify(allowed)); }
  return { path: p, name: path.basename(p) || p };
});
ipcMain.handle('list', async (e, dir) => {
  dir = check(dir);
  const out = [];
  for (const d of await fsp.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    let isDir = d.isDirectory(), isFile = d.isFile();
    if (d.isSymbolicLink()) try { const s = await fsp.stat(p); isDir = s.isDirectory(); isFile = s.isFile(); } catch { continue; }
    if (isDir || isFile) out.push({ name: d.name, path: p, dir: isDir });
  }
  return out;
});
ipcMain.handle('stat', async (e, p) => { const s = await fsp.stat(check(p)); return { size: s.size, mtime: s.mtimeMs }; });
ipcMain.handle('read', async (e, p, off, len) => {
  if (!(len >= 0 && len <= 1e8 && off >= 0)) throw new Error('Ungültiger Bereich');
  const f = await fsp.open(check(p), 'r');
  try {
    const buf = new Uint8Array(len); let n = 0;
    while (n < len) { const r = await f.read(buf, n, len - n, off + n); if (!r.bytesRead) break; n += r.bytesRead; }
    return buf;
  } finally { await f.close(); }
});
ipcMain.handle('show', (e, p) => shell.showItemInFolder(check(p)));

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  try { allowed = JSON.parse(fs.readFileSync(store(), 'utf8')); } catch {}
  protocol.handle('app', () => new Response(fs.readFileSync(path.join(__dirname, 'index.html')), { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  const ses = session.defaultSession;
  ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(app|blob|data|devtools):/.test(d.url) }));
  ses.setPermissionRequestHandler((w, p, cb) => cb(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Ansicht', submenu: [
    { role: 'togglefullscreen', label: 'Vollbild', accelerator: 'F11' }, { role: 'zoomIn', label: 'Größer' }, { role: 'zoomOut', label: 'Kleiner' },
    { role: 'resetZoom', label: 'Normale Größe' }, { type: 'separator' }, { role: 'quit', label: 'Beenden' }] }, { role: 'editMenu', label: 'Bearbeiten' }]));
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 420, minHeight: 480, backgroundColor: '#14171c', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadURL('app://bibliothek/');
});
