// preload.js
// Keep minimal — used for future IPC if needed.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // future secure APIs
});
