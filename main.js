const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

function getDatabasePath() {
  return path.join(app.getPath("userData"), "apps.json");
}

function loadApps() {
  const db = getDatabasePath();

  if (!fs.existsSync(db)) {
    fs.writeFileSync(db, "[]");
  }

  return JSON.parse(fs.readFileSync(db));
}

function saveApps(apps) {
  fs.writeFileSync(
    getDatabasePath(),

    JSON.stringify(apps, null, 4),
  );
}

function getTimerPath() {
  return path.join(app.getPath("userData"), "timer.json");
}

function loadTimer() {
  const file = getTimerPath();

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({}));
  }

  return JSON.parse(fs.readFileSync(file));
}

function saveTimer(timer) {
  fs.writeFileSync(
    getTimerPath(),

    JSON.stringify(timer, null, 4),
  );
}

function getLogPath() {
  return path.join(
    app.getPath("userData"),

    "activity.json",
  );
}

function loadLogs() {
  const file = getLogPath();

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
  }

  return JSON.parse(fs.readFileSync(file));
}

function addLog(message) {
  const logs = loadLogs();

  logs.unshift({
    message,

    time: new Date().toLocaleString(),
  });

  fs.writeFileSync(
    getLogPath(),

    JSON.stringify(logs, null, 4),
  );
}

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

  const selected = result.filePaths[0];

  const apps = loadApps();

  const alreadyExists = apps.some((app) => app.path === selected);

  if (alreadyExists) {
    return selected;
  }

  apps.push({
    id: Date.now(),

    name: path.basename(selected, ".exe"),

    path: selected,

    enabled: true,
  });

  saveApps(apps);

  addLog("Application added : " + path.basename(selected));

  return selected;
});

ipcMain.handle("get-apps", () => {
  return loadApps();
});
app.whenReady().then(createWindow);

ipcMain.handle("delete-app", (event, id) => {
  const apps = loadApps();
  const updated = apps.filter((app) => app.id !== id);
  saveApps(updated);
  addLog("Application deleted");
  return true;
});

ipcMain.handle("save-timer", (event, data) => {
  saveTimer(data);

  return true;
});

ipcMain.handle("get-timer", () => {
  return loadTimer();
});

ipcMain.handle("get-protection-state",()=>{

    const timer=loadTimer();

    if(!timer.endTime){

        return false;

    }

    return Date.now()<timer.endTime;

});

ipcMain.handle("scan-running-apps", async () => {
  return new Promise((resolve) => {
    exec("tasklist", (err, stdout) => {
      if (err) {
        resolve([]);

        return;
      }

      resolve(stdout);
    });
  });
});

ipcMain.handle("get-logs", () => {
  return loadLogs();
});

ipcMain.handle("add-log", (event, message) => {
  addLog(message);
  return true;
});
