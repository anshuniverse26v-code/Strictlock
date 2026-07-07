const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,

    height: 850,

    minWidth: 1200,

    minHeight: 750,

    autoHideMenuBar: true,

    backgroundColor: "#0B1220",

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),

      contextIsolation: true,

      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, "src/index.html"));
}

ipcMain.handle("pick-app", async () => {
  const result = await dialog.showOpenDialog({
    title: "Select Application",

    properties: ["openFile"],

    filters: [
      {
        name: "Applications",
        extensions: ["exe"],
      },
    ],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});
app.whenReady().then(createWindow);
