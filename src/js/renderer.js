// function updateClock(){

// const now=new Date();

// document.getElementById("clock").innerHTML=

// now.toLocaleTimeString();

// }

// updateClock();

// setInterval(updateClock,1000);

async function loadPage(page) {
  const response = await fetch("pages/" + page + ".html");

  const html = await response.text();

  document.getElementById("pageContainer").innerHTML = html;

  if (page === "dashboard") {
    startClock();
  }
  if(page==="apps"){

    initializeAppsPage();

}
}

function startClock() {
  const clock = document.getElementById("clock");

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

    const box = document.getElementById("selectedApp");

    box.style.display = "block";

    box.innerHTML = `

            <h3>Selected Application</h3>

            <p>${file}</p>

        `;
  };
}
