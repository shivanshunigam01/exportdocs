const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  storeGet: () => ipcRenderer.invoke('store:get'),
  storeSet: (d) => ipcRenderer.invoke('store:set', d),
  openFile: (filters) => ipcRenderer.invoke('dialog:openFile', filters),
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  saveBinary: (p) => ipcRenderer.invoke('file:saveBinary', p),
  saveDocument: (p) => ipcRenderer.invoke('file:saveDocument', p),
  readFile: (p) => ipcRenderer.invoke('file:read', p),
  openPath: (p) => ipcRenderer.invoke('shell:open', p),
  showInFolder: (p) => ipcRenderer.invoke('shell:showItemInFolder', p),
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
});
