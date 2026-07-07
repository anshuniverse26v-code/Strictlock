const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {

    pickApp() {

        return ipcRenderer.invoke("pick-app");

    }

});