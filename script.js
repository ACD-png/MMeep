const games = [
  {id:"2048", name:"2048", category:"Puzzle", color:"#304a27", desc:"Merge tiles and reach the big number.", url:"https://play2048.co/"},
  {id:"tetris", name:"Tetris", category:"Puzzle", color:"#49356b", desc:"The classic block-stacking game.", url:"https://tetris.com/play-tetris"},
  {id:"slope", name:"Slope", category:"Arcade", color:"#713f25", desc:"Roll fast and avoid falling.", url:"https://slopegame.io/"},
  {id:"wordle", name:"Wordle", category:"Puzzle", color:"#234b62", desc:"Guess the hidden word.", url:"https://www.nytimes.com/games/wordle/index.html"},
  {id:"alchemy", name:"Little Alchemy 2", category:"Creative", color:"#1f5751", desc:"Combine elements and discover things.", url:"https://littlealchemy2.com/"},
  {id:"gartic", name:"Gartic Phone", category:"Multiplayer", color:"#6b344d", desc:"Draw, guess, and play with friends.", url:"https://garticphone.com/"},
  {id:"geo", name:"GeoGuessr", category:"Puzzle", color:"#234b62", desc:"Explore the world and guess locations.", url:"https://www.geoguessr.com/"},
  {id:"roblox", name:"Roblox", category:"Multiplayer", color:"#662d2b", desc:"Explore experiences made by players.", url:"https://www.roblox.com/"},
  {id:"coolmath", name:"Coolmath Games", category:"Puzzle", color:"#71602a", desc:"Puzzles, logic, and arcade games.", url:"https://www.coolmathgames.com/"},
  {id:"sketch", name:"Sketchpad", category:"Creative", color:"#713f25", desc:"Draw and doodle online.", url:"https://sketch.io/sketchpad/"},
  {id:"itch", name:"itch.io", category:"Creative", color:"#49356b", desc:"Discover independent games.", url:"https://itch.io/games"},
  {id:"jigsaw", name:"Jigsaw Explorer", category:"Puzzle", color:"#304a27", desc:"Relax with a jigsaw puzzle.", url:"https://www.jigsawexplorer.com/"}
];

const websites = [
  {name:"YouTube", url:"https://www.youtube.com/", domain:"youtube.com"},
  {name:"TikTok", url:"https://www.tiktok.com/", domain:"tiktok.com"},
  {name:"Kick", url:"https://kick.com/", domain:"kick.com"},
  {name:"Snapchat", url:"https://www.snapchat.com/", domain:"snapchat.com"},
  {name:"Discord", url:"https://discord.com/app", domain:"discord.com"}
];

let favorites = JSON.parse(localStorage.getItem("mmeep-favorites") || "[]");
let recent = JSON.parse(localStorage.getItem("mmeep-recent") || "[]");
let filter = "All";

function saveData() {
  localStorage.setItem("mmeep-favorites", JSON.stringify(favorites));
  localStorage.setItem("mmeep-recent", JSON.stringify(recent));
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  document.getElementById(page).classList.remove("hidden");

  document.querySelectorAll(".nav-button[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  render();
  window.scrollTo({top: 0, behavior: "smooth"});
}

function websiteCard(site) {
  return `
    <a class="website-card"
       href="${site.url}"
       onclick="openInProxy('${site.url}'); return false;">
      <img
        src="https://www.google.com/s2/favicons?domain=${site.domain}&sz=128"
        alt=""
        loading="lazy">
      <span>${site.name}</span>
    </a>
  `;
}

function gameCard(game) {
  const saved = favorites.includes(game.id);
  const domain = new URL(game.url).hostname;

  return `
    <article class="game-card">
      <div class="game-art" style="--game-color:${game.color}">
        <img
          src="https://www.google.com/s2/favicons?domain=${domain}&sz=128"
          alt=""
          loading="lazy"
          onerror="this.style.display='none'">
        <button
          class="favorite-button"
          onclick="toggleFavorite('${game.id}')"
          aria-label="${saved ? "Remove from" : "Add to"} favorites">
          ${saved ? "Saved" : "Save"}
        </button>
      </div>

      <div class="game-info">
        <h3>${game.name}</h3>
        <p>${game.desc}</p>
        <div class="game-meta">
          <small>${game.category}</small>
          <button onclick="playGame('${game.id}')">Play</button>
        </div>
      </div>
    </article>
  `;
}

function render() {
  const searchInput = document.getElementById("search");
  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

  const matchingGames = games.filter(game =>
    (game.name + " " + game.desc + " " + game.category)
      .toLowerCase()
      .includes(query)
  );

  const matchingWebsites = websites.filter(site =>
    site.name.toLowerCase().includes(query)
  );

  const websitesEl = document.getElementById("websites");
  if (websitesEl) {
    websitesEl.innerHTML = matchingWebsites.length
      ? matchingWebsites.map(websiteCard).join("")
      : '<p class="empty-state">No websites found.</p>';
  }

  const popularEl = document.getElementById("popular");
  if (popularEl) {
    popularEl.innerHTML =
      matchingGames.slice(0, 4).map(gameCard).join("") ||
      '<p class="empty-state">No games found.</p>';
  }

  const allGamesEl = document.getElementById("allGames");
  if (allGamesEl) {
    allGamesEl.innerHTML =
      matchingGames
        .filter(game => filter === "All" || game.category === filter)
        .map(gameCard)
        .join("") ||
      '<p class="empty-state">No games found.</p>';
  }

  const favEl = document.getElementById("favoriteGames");
  if (favEl) {
    favEl.innerHTML =
      matchingGames
        .filter(game => favorites.includes(game.id))
        .map(gameCard)
        .join("") ||
      '<p class="empty-state">No saved games yet.</p>';
  }

  const recentEl = document.getElementById("recentGames");
  if (recentEl) {
    recentEl.innerHTML =
      recent
        .map(id => games.find(game => game.id === id))
        .filter(game => game && (
          game.name + " " + game.desc + " " + game.category
        ).toLowerCase().includes(query))
        .map(gameCard)
        .join("") ||
      '<p class="empty-state">No recently played games.</p>';
  }
}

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
