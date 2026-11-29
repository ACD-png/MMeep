
const games = [
  {id:"2048", name:"2048", emoji:"🔢", category:"Puzzle", color:"#304a27", desc:"Merge tiles and reach the big number.", url:"https://play2048.co/"},
  {id:"tetris", name:"Tetris", emoji:"🟪", category:"Puzzle", color:"#49356b", desc:"The classic block-stacking game.", url:"https://tetris.com/play-tetris"},
  {id:"slope", name:"Slope", emoji:"🔴", category:"Arcade", color:"#713f25", desc:"Roll fast and avoid falling.", url:"https://slopegame.io/"},
  {id:"wordle", name:"Wordle", emoji:"🔤", category:"Puzzle", color:"#234b62", desc:"Guess the hidden word.", url:"https://www.nytimes.com/games/wordle/index.html"},
  {id:"alchemy", name:"Little Alchemy 2", emoji:"⚗️", category:"Creative", color:"#1f5751", desc:"Combine elements and discover things.", url:"https://littlealchemy2.com/"},
  {id:"gartic", name:"Gartic Phone", emoji:"🖍️", category:"Multiplayer", color:"#6b344d", desc:"Draw, guess, and laugh with friends.", url:"https://garticphone.com/"},
  {id:"geo", name:"GeoGuessr", emoji:"🌍", category:"Puzzle", color:"#234b62", desc:"Explore the world and guess locations.", url:"https://www.geoguessr.com/"},
  {id:"roblox", name:"Roblox", emoji:"🧱", category:"Multiplayer", color:"#662d2b", desc:"Explore experiences made by players.", url:"https://www.roblox.com/"},
  {id:"coolmath", name:"Coolmath Games", emoji:"🧠", category:"Puzzle", color:"#71602a", desc:"Puzzles, logic, and arcade games.", url:"https://www.coolmathgames.com/"},
  {id:"sketch", name:"Sketchpad", emoji:"✏️", category:"Creative", color:"#713f25", desc:"Draw and doodle online.", url:"https://sketch.io/sketchpad/"},
  {id:"itch", name:"itch.io", emoji:"🎮", category:"Creative", color:"#49356b", desc:"Discover indie games.", url:"https://itch.io/games"},
  {id:"jigsaw", name:"Jigsaw Explorer", emoji:"🧩", category:"Puzzle", color:"#304a27", desc:"Relax with a jigsaw puzzle.", url:"https://www.jigsawexplorer.com/"}
];

let favorites = JSON.parse(localStorage.getItem("mmeep-favorites") || "[]");
let recent = JSON.parse(localStorage.getItem("mmeep-recent") || "[]");
let filter = "All";

function saveData() {
  localStorage.setItem("mmeep-favorites", JSON.stringify(favorites));
  localStorage.setItem("mmeep-recent", JSON.stringify(recent));
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById(page).classList.remove("hidden");
  render();
}

function card(game) {
  const saved = favorites.includes(game.id);

  return `
    <article class="card">
      <div class="art" style="background:${game.color}">
        ${game.emoji}
      </div>
      <button class="heart" onclick="toggleFavorite('${game.id}')">
        ${saved ? "♥" : "♡"}
      </button>
      <div class="card-content">
        <h3>${game.name}</h3>
        <p>${game.desc}</p>
        <div class="card-actions">
          <small>${game.category}</small>
          <button onclick="playGame('${game.id}')">Play ↗</button>
        </div>
      </div>
    </article>
  `;
}

function render() {
  const query = document.getElementById("search").value.toLowerCase();

  const matches = games.filter(g =>
    (g.name + g.desc + g.category).toLowerCase().includes(query)
  );

  document.getElementById("popular").innerHTML =
    games.slice(0,4).map(card).join("");

  document.getElementById("allGames").innerHTML =
    matches.filter(g => filter === "All" || g.category === filter)
      .map(card).join("");

  document.getElementById("favoriteGames").innerHTML =
    games.filter(g => favorites.includes(g.id)).map(card).join("");

  document.getElementById("recentGames").innerHTML =
    recent.map(id => games.find(g => g.id === id))
      .filter(Boolean).map(card).join("");

  ["allGames","favoriteGames","recentGames"].forEach(id => {
    if (!document.getElementById(id).innerHTML.trim()) {
      document.getElementById(id).innerHTML =
        '<p style="color:var(--muted)">Nothing here yet!</p>';
    }
  });
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(x => x !== id);
  } else {
    favorites.push(id);
  }
  saveData();
  render();
}

function playGame(id) {
  const game = games.find(g => g.id === id);
  if (!game) return;

  recent = [id, ...recent.filter(x => x !== id)].slice(0, 12);
  saveData();
  render();
  window.open(game.url, "_blank", "noopener,noreferrer");
}

function setFilter(category) {
  filter = category;
  showPage("games");
}

function toggleTheme() {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "mmeep-light",
    document.body.classList.contains("light")
  );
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

render();
