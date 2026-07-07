let timerInterval = null;

async function loadPage(page) {
  const response = await fetch("pages/" + page + ".html");
  const html = await response.text();
  document.getElementById("pageContainer").innerHTML = html;
  if (page === "dashboard") {
    startClock();
  }
  if (page === "apps") {
    initializeAppsPage();
  }
  if (page === "timer") {
    initializeTimerPage();
  }
  if (page === "activity") {
    loadActivity();
  }
  if (page === "dashboard") {
    startClock();

    updateProtectionState();
  }
}

function startClock() {
  const clock = document.getElementById("clock");

  if (!clock) return;

  function update() {
    clock.innerHTML = new Date().toLocaleTimeString();
  }

  update();

  setInterval(update, 1000);
}

loadPage("dashboard");

// Helps Visiting from one page to another
dashboardBtn.onclick = () => {
  setActive("dashboardBtn");
  loadPage("dashboard");
};

appsBtn.onclick = () => {
  setActive("appsBtn");
  loadPage("apps");
};

websiteBtn.onclick = () => {
  setActive("websiteBtn");
  loadPage("websites");
};

timerBtn.onclick = () => {
  setActive("timerBtn");
  loadPage("timer");
};

activityBtn.onclick = () => {
  setActive("activityBtn");
  loadPage("activity");
};

settingsBtn.onclick = () => {
  setActive("settingsBtn");
  loadPage("settings");
};

// Sidebar active state
function setActive(id) {
  document
    .querySelectorAll("nav button")
    .forEach((btn) => btn.classList.remove("active"));

  document.getElementById(id).classList.add("active");
}

// Function to initialize the apps page
async function initializeAppsPage() {
  const btn = document.getElementById("addAppBtn");

  if (!btn) return;
  btn.onclick = async () => {
    const file = await window.electronAPI.pickApp();

    if (!file) return;
    loadSavedApps();
    const box = document.getElementById("selectedApp");

    box.style.display = "block";
    box.innerHTML = `
            <h3>Selected Application</h3>
            <p>${file}</p>
        `;
  };
  loadSavedApps();
}

// Function to load saved applications and display them
async function loadSavedApps() {
  const apps = await window.electronAPI.getApps();

  const container = document.getElementById("appList");

  if (!container) return;

  container.innerHTML = "";

  if (apps.length === 0) {
    container.innerHTML = `

<div class="emptyState">

No protected applications yet.

</div>

`;

    return;
  }

  const running = await window.electronAPI.scanRunningApps();
  apps.forEach((app) => {
    container.innerHTML += `

<div class="appItem">

<h3>${app.name}</h3>

<p>${app.path}</p>

<button
class="deleteBtn"
data-id="${app.id}">

Delete

</button>

</div>

`;
  });

  document.querySelectorAll(".deleteBtn").forEach((btn) => {
    btn.onclick = async () => {
      await window.electronAPI.deleteApp(Number(btn.dataset.id));

      loadSavedApps();
    };
  });
}

// Function to initialize the timer page
async function initializeTimerPage() {
  const btn = document.getElementById("startTimerBtn");

  const output = document.getElementById("countdown");

  const input = document.getElementById("daysInput");

  const timer = await window.electronAPI.getTimer();

  if (timer.endTime) {
    startCountdown(timer.endTime);
  }

  btn.onclick = async () => {
    const days = Number(input.value);

    const endTime = Date.now() + days * 24 * 60 * 60 * 1000;

    await window.electronAPI.saveTimer({
      endTime,
    });
    updateProtectionState();

    await window.electronAPI.addLog("Protection timer started");

    startCountdown(endTime);

    startCountdown(endTime);

    startProtectionMonitor();
  };

  function startCountdown(end) {
    update();

    if (timerInterval) {
      clearInterval(timerInterval);
    }

    timerInterval = setInterval(update, 1000);

    function update() {
      const diff = end - Date.now();

      if (diff <= 0) {
        output.innerHTML = "Protection Finished";
        updateProtectionState();
        return;
      }

      const d = Math.floor(diff / 86400000);

      const h = Math.floor((diff % 86400000) / 3600000);

      const m = Math.floor((diff % 3600000) / 60000);

      const s = Math.floor((diff % 60000) / 1000);

      output.innerHTML = `${d}d ${h}h ${m}m ${s}s`;
    }
  }
}

// Function to scan running applications
let monitorInterval = null;

async function startProtectionMonitor() {
  if (monitorInterval) {
    clearInterval(monitorInterval);
  }

  monitorInterval = setInterval(async () => {
    const timer = await window.electronAPI.getTimer();

    if (!timer.endTime) {
      return;
    }

    if (Date.now() > timer.endTime) {
      clearInterval(monitorInterval);

      return;
    }

    const running = await window.electronAPI.scanRunningApps();

    const apps = await window.electronAPI.getApps();

    apps.forEach((app) => {
      const exe = app.name + ".exe";

      if (running.includes(exe)) {
        console.log(
          "[PROTECTED]",

          exe,

          "is running.",
        );
      }
    });
  }, 2000);
}

// Function to load activity logs and display them
async function loadActivity() {
  const logs = await window.electronAPI.getLogs();

  const container = document.getElementById("activityList");

  if (!container) return;

  container.innerHTML = "";

  logs.forEach((log) => {
    container.innerHTML += `

<div class="logItem">

<b>${log.message}</b>

<div class="logTime">

${log.time}

</div>

</div>

`;
  });
}

// Function to update the protection state indicator on the dashboard
async function updateProtectionState() {
  const active = await window.electronAPI.getProtectionState();

  const dot = document.getElementById("protectionIndicator");

  const text = document.getElementById("protectionText");

  const sub = document.getElementById("protectionSubText");

  if (!dot) return;

  if (active) {
    dot.className = "indicator green";

    text.innerHTML = "Protection Active";

    sub.innerHTML = "StrictLock is protecting your apps.";
  } else {
    dot.className = "indicator red";

    text.innerHTML = "Protection Inactive";

    sub.innerHTML = "No active protection.";
  }
}

// Periodically refresh the apps list every 3 seconds
setInterval(() => {
  const page = document.getElementById("appList");

  if (page) {
    loadSavedApps();
  }
}, 3000);
