const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopApi", {
  listProjects: () => ipcRenderer.invoke("projects:list"),
  pickImageFile: () => ipcRenderer.invoke("dialog:pickImage"),
  saveImageFile: (dataUrl, defaultFileName) =>
    ipcRenderer.invoke("file:save-image", { dataUrl, defaultFileName }),
  controlWindow: (action) => ipcRenderer.send("window:control", action)
});
