const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  pickApp() {
    return ipcRenderer.invoke("pick-app");
  },

  getApps() {
    return ipcRenderer.invoke("get-apps");
  },

  deleteApp(id) {
    return ipcRenderer.invoke("delete-app", id);
  },

  saveTimer(timer) {
    return ipcRenderer.invoke("save-timer", timer);
  },

  getTimer() {
    return ipcRenderer.invoke("get-timer");
  },

  scanRunningApps() {
    return ipcRenderer.invoke("scan-running-apps");
  },
  getLogs() {
    return ipcRenderer.invoke("get-logs");
  },

  addLog(message) {
    return ipcRenderer.invoke(
      "add-log",

      message,
    );
  },
  getProtectionState() {
    return ipcRenderer.invoke("get-protection-state");
  },
});
