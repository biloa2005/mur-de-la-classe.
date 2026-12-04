const cities = [
  { name: "Bafoussam", region: "Ouest" },
  { name: "Dschang", region: "Ouest" },
  { name: "Mbouda", region: "Ouest" },
  { name: "Bangangté", region: "Ouest" },
  { name: "Bafang", region: "Ouest" },
  { name: "Foumban", region: "Ouest" },
  { name: "Douala", region: "Littoral" },
  { name: "Edéa", region: "Littoral" },
  { name: "Loum", region: "Littoral" },
  { name: "Nkongsamba", region: "Littoral" },
  { name: "Manjo", region: "Littoral" },
  { name: "Yaoundé", region: "Centre" },
  { name: "Mbalmayo", region: "Centre" },
  { name: "Bafia", region: "Centre" },
  { name: "Eséka", region: "Centre" },
  { name: "Obala", region: "Centre" },
  { name: "Ebolowa", region: "Sud" },
  { name: "Kribi", region: "Sud" },
  { name: "Sangmélima", region: "Sud" },
  { name: "Ambam", region: "Sud" },
  { name: "Bertoua", region: "Est" },
  { name: "Batouri", region: "Est" },
  { name: "Abong-Mbang", region: "Est" },
  { name: "Yokadouma", region: "Est" },
  { name: "Garoua", region: "sud est" },
  { name: "Guider", region: "Nord" },
  { name: "Figuil", region: "Nord" },
  { name: "Poli", region: "Nord" },
  { name: "Maroua", region: "Extrême-Nord" },
  { name: "Kousséri", region: "Extrême-Nord" },
  { name: "Mokolo", region: "Extrême-Nord" },
  { name: "Yagoua", region: "Extrême-Nord" },
  { name: "Ngaoundéré", region: "Adamaoua" },
  { name: "Meiganga", region: "Adamaoua" },
  { name: "Tibati", region: "nord" },
  { name: "Banyo", region: "Adamaoua" },
  { name: "Bamenda", region: "Nord-Ouest" },
  { name: "Kumbo", region: "Nord-Ouest" },
  { name: "Wum", region: "Nord-Ouest" },
  { name: "Ndop", region: "Nord-Ouest" },
  { name: "Limbe", region: "Sud-Ouest" },
  { name: "Buea", region: "Sud-Ouest" },
  { name: "Kumba", region: "est" },
  { name: "Mamfe", region: "Sud-Ouest" },
  { name: "tika", region: "Sud-Ouest" },
  { name: "bamenda", region: "peace maker" }
];
// Script de personnalisation et d'interactions ajouté par Audrey
const grid = document.getElementById("cityGrid");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const resetButton = document.getElementById("resetButton");

const regions = [...new Set(cities.map(city => city.region))].sort((a, b) => a.localeCompare(b, "fr"));
regions.forEach(region => {
  const option = document.createElement("option");
  option.value = region;
  option.textContent = region;
  regionFilter.appendChild(option);
});

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
const action = document.querySelector(".action")
action.addEventListener("click",()=>{
  alert("yo bro")
})
const topo = document.querySelector(".topo")
topo.addEventListener("click",()=>{
  alert("tipo")
})

function renderCities() {
  const query = normalize(searchInput.value.trim());
  const selectedRegion = regionFilter.value;

  const filtered = cities.filter(city => {
    const matchesName = normalize(city.name).includes(query);
    const matchesRegion = selectedRegion === "Toutes" || city.region === selectedRegion;
    return matchesName && matchesRegion;

    resultCount.textContent =
  `${filtered.length} ville(s) trouvée(s) sur ${cities.length}`;
  });

  grid.innerHTML = "";
  filtered.forEach((city, index) => {
    const card = document.createElement("article");
    card.className = "city-card";
    card.style.animationDelay = `${Math.min(index * 35, 350)}ms`;
    card.style.setProperty("--tint", ["#e4f3e9", "#fff3d4", "#fce8e8"][index % 3]);

    const top = document.createElement("div");
    top.className = "city-top";

    const heading = document.createElement("h3");
    heading.textContent = city.name;

    const number = document.createElement("span");
    number.className = "city-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const tag = document.createElement("span");
    tag.className = "region-tag";
    tag.textContent = city.region;

    top.append(heading, number);
    card.append(top, tag);
    grid.appendChild(card);
  });

  resultCount.textContent = `${filtered.length} ville${filtered.length > 1 ? "s" : ""} affichée${filtered.length > 1 ? "s" : ""}`;
  emptyState.hidden = filtered.length !== 0;
}

searchInput.addEventListener("input", renderCities);
regionFilter.addEventListener("change", renderCities);
resetButton.addEventListener("click", () => {
  searchInput.value = "";
  regionFilter.value = "Toutes";
  renderCities();
});

renderCities();

// 1. Mode sombre mémorisé
const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️ Mode clair";
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀️ Mode clair" : "🌙 Mode sombre";
});

// 2. Bouton "retour en haut" : visible après 300 px de défilement
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  backToTop.hidden = window.scrollY < 300;
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 3. Appuyer sur "/" place le curseur dans la barre de recherche
document.addEventListener("keydown", (e) => {
  const searchInput = document.getElementById("searchInput");
  if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
});
