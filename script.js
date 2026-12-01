function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  saveData();
  render();
}

function playGame(id) {
  const game = games.find(item => item.id === id);
  if (!game) return;

  recent = [id, ...recent.filter(item => item !== id)].slice(0, 12);
  saveData();
  render();

  openInProxy(game.url);
}

function setFilter(category, button) {
  filter = category;

  document.querySelectorAll(".filter").forEach(item => {
    item.classList.remove("active");
  });

  button.classList.add("active");
  showPage("games");
}

function toggleTheme() {
  document.body.classList.toggle("light");
  localStorage.setItem("mmeep-light", document.body.classList.contains("light"));
}

function clearFavorites() {
  favorites = [];
  saveData();
  render();
}

function clearRecent() {
  recent = [];
  saveData();
  render();
}

if (localStorage.getItem("mmeep-light") === "true") {
  document.body.classList.add("light");
}

// Render shortcuts and games immediately before proxy setup
render();

// SCRAMJET V2 & BAREMUX
let scramjet = null;
let scramjetReady = null;

async function initScramjet() {
  if (scramjetReady) return scramjetReady;

  scramjetReady = (async () => {
    if (typeof $scramjetLoadController === "undefined") {
      throw new Error("Scramjet script failed to load from /scram/scramjet.all.js");
    }
    const { ScramjetController } = $scramjetLoadController();
    scramjet = new ScramjetController({
      prefix: "/scramjet/",
      files: {
        wasm: "/scram/scramjet.wasm.wasm",
        all: "/scram/scramjet.all.js",
        sync: "/scram/scramjet.sync.js",
      },
    });
    await scramjet.init();

    await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;

    const connection = new BareMux.BareMuxConnection("/baremux/worker.js");
    const wispUrl =
      (location.protocol === "https:" ? "wss://" : "ws://") +
      location.host +
      "/wisp/";
    await connection.setTransport("/epoxy/index.mjs", [{ wisp: wispUrl }]);
  })();

  return scramjetReady;
}

// MMEEP BROWSER
let browserHistory = [];
let browserPosition = -1;

function openInProxy(url) {
  browserHistory = browserHistory.slice(0, browserPosition + 1);
  browserHistory.push(url);
  browserPosition++;
  loadBrowserPage(url);
}

function browserGo(event) {
  event.preventDefault();

  const input =
    event.target.querySelector("input") ||
    document.getElementById("addressInput") ||
    document.getElementById("browserAddress");

  const searchEngine = document.getElementById("browserSearchEngine");
  let value = input.value.trim();

  if (!value) return;

  let destination;

  try {
    if (/^https?:\/\//i.test(value)) {
      destination = new URL(value);
    } else if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/i.test(value)) {
      destination = new URL("https://" + value);
    } else {
      const engine = searchEngine.value;
      destination = new URL(engine + encodeURIComponent(value));
    }
  } catch {
    document.getElementById("browserStatus").textContent = "That address is not valid.";
    return;
  }

  if (!["http:", "https:"].includes(destination.protocol)) return;

  openInProxy(destination.href);
}

async function loadBrowserPage(url) {
  const frame = document.getElementById("browserFrame");
  const address = document.getElementById("browserAddress");
  const status = document.getElementById("browserStatus");
  const homeAddress = document.getElementById("addressInput");

  address.value = url;
  if (homeAddress) homeAddress.value = url;
  status.textContent = "Loading via Scramjet: " + url;

  showPage("browser");

  try {
    await initScramjet();
    frame.src = scramjet.encodeUrl(url);
    status.textContent = "Loaded: " + url;
  } catch (err) {
    console.error(err);
    status.textContent = "Proxy error: " + err.message;
  }
}

function browserBack() {
  if (browserPosition <= 0) return;
  browserPosition--;
  loadBrowserPage(browserHistory[browserPosition]);
}

function browserForward() {
  if (browserPosition >= browserHistory.length - 1) return;
  browserPosition++;
  loadBrowserPage(browserHistory[browserPosition]);
}

function browserRefresh() {
  if (browserPosition >= 0 && browserHistory[browserPosition]) {
    loadBrowserPage(browserHistory[browserPosition]);
  }
}

function browserHome() {
  document.getElementById("browserFrame").src = "about:blank";
  document.getElementById("browserAddress").value = "";
  document.getElementById("browserStatus").textContent = "Ready to browse";
  showPage("home");
}
