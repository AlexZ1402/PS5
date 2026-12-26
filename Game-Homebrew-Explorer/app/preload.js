const { contextBridge, ipcRenderer: i } = require('electron');
contextBridge.exposeInMainWorld('native', {
  pick: () => i.invoke('pick'), list: p => i.invoke('list', p), stat: p => i.invoke('stat', p),
  read: (p, o, l) => i.invoke('read', p, o, l), show: p => i.invoke('show', p)
});
