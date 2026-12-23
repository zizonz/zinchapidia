// 화면(HTML)이 앱에게 부탁할 수 있는 일은 여기 적힌 것뿐이에요.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pet", {
  openPanel: () => ipcRenderer.send("open-panel"),
  toggle: () => ipcRenderer.send("toggle-pet"),
  quit: () => ipcRenderer.send("quit"),
});
