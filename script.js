const cities = [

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
  { name: "Garoua", region: "Nord" },
  { name: "Guider", region: "Nord" },
  { name: "Figuil", region: "Nord" },
  { name: "Poli", region: "Nord" },
  { name: "Maroua", region: "Extrême-Nord" },
  { name: "Kousséri", region: "Extrême-Nord" },
  { name: "Mokolo", region: "Extrême-Nord" },
  { name: "Yagoua", region: "Extrême-Nord" },
  { name: "Ngaoundéré", region: "Adamaoua" },
  { name: "Meiganga", region: "Adamaoua" },
  { name: "Tibati", region: "Adamaoua" },
  { name: "Banyo", region: "Adamaoua" },
  { name: "Ngoum Petel", region: "Adamaoua" }, //Toutou Caleb
  { name: "Ngaouyanga", region: "Adamaoua" },//Toutou Caleb
  { name: "Bamenda", region: "Nord-Ouest" },
  { name: "Kumbo", region: "Nord-Ouest" },
  { name: "Wum", region: "Nord-Ouest" },
  { name: "Ndop", region: "Nord-Ouest" },
  { name: "Limbe", region: "Sud-Ouest" },
  { name: "Buea", region: "Sud-Ouest" },
  { name: "Kumba", region: "Sud-Ouest" },
  { name: "Mamfe", region: "Sud-Ouest" },
  { name: "Tiko", region: "Sud-Ouest" }
];

const grid = document.getElementById("cityGrid");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const resetButton = document.getElementById("resetButton");
const weatherForm = document.getElementById("weatherForm");
const weatherCitySelect = document.getElementById("weatherCity");
const weatherButton = weatherForm.querySelector("button");
const weatherStatus = document.getElementById("weatherStatus");
const weatherResult = document.getElementById("weatherResult");

const regions = [...new Set(cities.map(city => city.country))].sort((a, b) => a.localeCompare(b, "fr"));
regions.forEach(country => {
  const option = document.createElement("option");
  option.value = country;
  option.textContent = country;
  regionFilter.appendChild(option);
});

cities.forEach(city => {
  const option = document.createElement("option");
  option.value = city.name;
  option.textContent = city.name;
  weatherCitySelect.appendChild(option);
});

function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function getWeatherDescription(code) {
  const descriptions = {
    0: "Ciel dégagé",
    1: "Principalement dégagé",
    2: "Partiellement nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    55: "Bruine dense",
    56: "Bruine verglaçante légère",
    57: "Bruine verglaçante dense",
    61: "Pluie légère",
    63: "Pluie modérée",
    65: "Forte pluie",
    66: "Pluie verglaçante légère",
    67: "Forte pluie verglaçante",
    71: "Faibles chutes de neige",
    73: "Chutes de neige modérées",
    75: "Fortes chutes de neige",
    77: "Grains de neige",
    80: "Averses légères",
    81: "Averses modérées",
    82: "Fortes averses",
    85: "Faibles averses de neige",
    86: "Fortes averses de neige",
    95: "Orage",
    96: "Orage avec grêle légère",
    99: "Orage avec forte grêle"
  };
  return descriptions[code] || "Conditions météo variables";
}

function getWeatherIcon(code, isDay) {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if (code === 1 || code === 2) return isDay ? "🌤️" : "☁️";
  if (code === 45 || code === 48 || code === 3) return "☁️";
  if (code >= 51 && code <= 57) return "🌦️";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

function formatWeatherValue(value, unit) {
  const numericValue = Number(value);
  return value !== null && value !== undefined && Number.isFinite(numericValue)
    ? `${Math.round(numericValue)} ${unit}`
    : "Indisponible";
}

async function loadWeather(cityName) {
  const geocodingParams = new URLSearchParams({
    name: cityName,
    count: "10",
    language: "fr",
    format: "json",
    countryCode: "CM"
  });
  const geocodingResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${geocodingParams}`);
  if (!geocodingResponse.ok) {
    throw new Error(`Le service de recherche de villes a répondu avec le code ${geocodingResponse.status}.`);
  }

  const geocodingData = await geocodingResponse.json();
  const cameroonLocations = (geocodingData.results || []).filter(location => location.country_code === "CM");
  const location = cameroonLocations.find(location =>
    ["PPLC", "PPLA", "PPLA2", "PPLA3"].includes(location.feature_code)
  ) || cameroonLocations[0];

  if (!location) {
    throw new Error(`La ville « ${cityName} » n'a pas été trouvée au Cameroun.`);
  }

  const forecastParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day",
    daily: "temperature_2m_max,temperature_2m_min",
    forecast_days: "1",
    timezone: "auto"
  });
  const forecastResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${forecastParams}`);
  if (!forecastResponse.ok) {
    throw new Error(`Le service météo a répondu avec le code ${forecastResponse.status}.`);
  }

  const forecastData = await forecastResponse.json();
  const current = forecastData.current;
  const today = forecastData.daily;
  if (!current || !today || !today.temperature_2m_max || !today.temperature_2m_min) {
    throw new Error("Les données météo reçues sont incomplètes.");
  }

  document.getElementById("weatherCityName").textContent = `${location.name}, ${location.admin1 || location.country}`;
  document.getElementById("weatherIcon").textContent = getWeatherIcon(current.weather_code, current.is_day === 1);
  document.getElementById("weatherDescription").textContent = getWeatherDescription(current.weather_code);
  document.getElementById("weatherTemperature").textContent = formatWeatherValue(current.temperature_2m, "°C");
  document.getElementById("weatherRange").textContent =
    `Aujourd'hui : ${formatWeatherValue(today.temperature_2m_min[0], "°C")} à ${formatWeatherValue(today.temperature_2m_max[0], "°C")}`;
  document.getElementById("weatherFeelsLike").textContent = formatWeatherValue(current.apparent_temperature, "°C");
  document.getElementById("weatherHumidity").textContent = formatWeatherValue(current.relative_humidity_2m, "%");
  document.getElementById("weatherPrecipitation").textContent = formatWeatherValue(current.precipitation, "mm");
  document.getElementById("weatherWind").textContent = formatWeatherValue(current.wind_speed_10m, "km/h");
  weatherResult.hidden = false;
  weatherStatus.textContent = `Données mises à jour à ${current.time}.`;
}

function renderCities() {
  const query = normalize(searchInput.value.trim());
  const selectedRegion = regionFilter.value;

  const filtered = cities.filter(city => {
    const matchesName = normalize(city.name).includes(query);
    const matchesRegion = selectedRegion === "Toutes" || city.country === selectedRegion;
    return matchesName && matchesRegion;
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
    tag.textContent = city.country;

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

weatherForm.addEventListener("submit", async event => {
  event.preventDefault();
  const cityName = weatherCitySelect.value;
  if (!cityName) {
    weatherStatus.textContent = "Sélectionnez une ville pour consulter sa météo.";
    return;
  }

  weatherButton.disabled = true;
  weatherCitySelect.disabled = true;
  weatherResult.hidden = true;
  weatherStatus.textContent = `Chargement de la météo pour ${cityName}...`;

  try {
    await loadWeather(cityName);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Une erreur inconnue est survenue.";
    weatherStatus.textContent = `Impossible de consulter la météo. ${message}`;
  } finally {
    weatherButton.disabled = false;
    weatherCitySelect.disabled = false;
  }
});

renderCities();
