/* ============================================================
   Weather Dashboard — script.js
   Main application logic: UI, interactions, state management
   ============================================================ */

"use strict";

/* ============================================================
   1. DOM REFERENCES
   ============================================================ */
const cityInput      = document.getElementById("city-input");
const searchBtn      = document.getElementById("search-btn");
const locationBtn    = document.getElementById("location-btn");
const themeToggle    = document.getElementById("theme-toggle");
const errorMsg       = document.getElementById("error-msg");
const loader         = document.getElementById("loader");
const weatherCard    = document.getElementById("weather-card");
const emptyState     = document.getElementById("empty-state");
const recentSection  = document.getElementById("recent-searches");
const recentTags     = document.getElementById("recent-tags");
const clearHistory   = document.getElementById("clear-history");

// Weather card fields
const cityNameEl     = document.getElementById("city-name");
const countryEl      = document.getElementById("country-name");
const dateEl         = document.getElementById("weather-date");
const timeEl         = document.getElementById("weather-time");
const iconEl         = document.getElementById("weather-icon");
const conditionEl    = document.getElementById("weather-condition");
const tempEl         = document.getElementById("temperature");
const feelsLikeEl    = document.getElementById("feels-like");
const humidityEl     = document.getElementById("humidity");
const windSpeedEl    = document.getElementById("wind-speed");
const pressureEl     = document.getElementById("pressure");

/* ============================================================
   2. APPLICATION STATE
   ============================================================ */
const MAX_HISTORY   = 5;       // How many cities to remember
const HISTORY_KEY   = "wd_recent_cities";
const THEME_KEY     = "wd_theme";

// In-memory list of recent searches (loaded from localStorage)
let recentCities = loadFromStorage(HISTORY_KEY) || [];

/* ============================================================
   3. INITIALISATION  (runs once DOM is ready)
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // Apply saved theme preference
  applySavedTheme();

  // Render any stored recent searches
  renderRecentSearches();

  // ---- EVENT LISTENERS ----

  // Search button click
  searchBtn.addEventListener("click", handleSearch);

  // Press Enter inside the input field
  cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSearch();
  });

  // Current location button
  locationBtn.addEventListener("click", handleLocationSearch);

  // Dark/Light theme toggle
  themeToggle.addEventListener("click", toggleTheme);

  // Clear search history
  clearHistory.addEventListener("click", clearSearchHistory);

  // Live clock: update every second
  updateClock();
  setInterval(updateClock, 1000);
});

/* ============================================================
   4. SEARCH HANDLERS
   ============================================================ */

/**
 * handleSearch()
 * Called when the user clicks "Search" or presses Enter.
 * Validates input then triggers the API call.
 */
async function handleSearch() {
  const city = cityInput.value.trim();

  // --- Input validation ---
  if (!city) {
    showError("Please enter a city name.");
    shakeInput();
    return;
  }

  await getWeatherForCity(city);
}

/**
 * getWeatherForCity()
 * Fetches and displays weather data for the given city name.
 * @param {string} city
 */
async function getWeatherForCity(city) {
  showLoader();

  try {
    // Call the API helper (defined in api.js)
    const data = await fetchWeatherByCity(city);

    // On success: display card
    displayWeatherData(data);

    // Save to recent history
    addToHistory(data.name);

    // Clear the input for next search
    cityInput.value = "";

  } catch (err) {
    // Show a friendly error; hide loader
    showError(err.message);
    hideLoader();
  }
}

/* ============================================================
   5. GEOLOCATION  (Current Location)
   ============================================================ */

/**
 * handleLocationSearch()
 * Asks the browser for GPS coords, then fetches weather.
 */
function handleLocationSearch() {
  // Check if browser supports Geolocation
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  showLoader();

  navigator.geolocation.getCurrentPosition(
    // Success callback
    async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const data = await fetchWeatherByCoords(latitude, longitude);
        displayWeatherData(data);
        addToHistory(data.name);
      } catch (err) {
        showError(err.message);
        hideLoader();
      }
    },
    // Error callback
    (geoError) => {
      hideLoader();
      const geoMessages = {
        1: "Location access denied. Please allow location permissions.",
        2: "Location unavailable. Try searching by city name.",
        3: "Location request timed out. Please try again.",
      };
      showError(geoMessages[geoError.code] || "Unable to retrieve your location.");
    },
    // Options
    { timeout: 10000 }
  );
}

/* ============================================================
   6. DISPLAY WEATHER DATA
   ============================================================ */

/**
 * displayWeatherData()
 * Populates all weather card fields with data from the API.
 * @param {Object} data - OWM current weather response object
 */
function displayWeatherData(data) {
  // Destructure the API response for readability
  const {
    name: city,
    sys: { country },
    main: { temp, feels_like, humidity, pressure },
    weather: [{ description, icon }],
    wind: { speed },
    dt,
    timezone,
  } = data;

  // ---- Populate fields ----
  cityNameEl.textContent   = city;
  countryEl.textContent    = `📍 ${country}`;
  conditionEl.textContent  = description;
  tempEl.textContent       = Math.round(temp);
  feelsLikeEl.textContent  = `${Math.round(feels_like)}°C`;
  humidityEl.textContent   = `${humidity}%`;
  windSpeedEl.textContent  = `${speed} m/s`;
  pressureEl.textContent   = `${pressure} hPa`;

  // ---- Weather icon ----
  iconEl.src = getWeatherIconUrl(icon);
  iconEl.alt = description;

  // ---- Date & Time from API timestamp + timezone offset ----
  const localTime = new Date((dt + timezone) * 1000);
  dateEl.textContent = localTime.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  timeEl.textContent = localTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

  // ---- Show the card, hide loader & empty state ----
  hideLoader();
  hideError();
  showWeatherCard();
}

/* ============================================================
   7. RECENT SEARCH HISTORY
   ============================================================ */

/**
 * addToHistory()
 * Adds a city to the front of the recent list (max 5, no duplicates).
 * @param {string} cityName
 */
function addToHistory(cityName) {
  // Normalise: trim and title-case
  const name = cityName.trim();

  // Remove duplicate (case-insensitive)
  recentCities = recentCities.filter(
    (c) => c.toLowerCase() !== name.toLowerCase()
  );

  // Prepend the new city
  recentCities.unshift(name);

  // Keep only the last MAX_HISTORY cities
  if (recentCities.length > MAX_HISTORY) {
    recentCities = recentCities.slice(0, MAX_HISTORY);
  }

  // Persist and re-render
  saveToStorage(HISTORY_KEY, recentCities);
  renderRecentSearches();
}

/**
 * renderRecentSearches()
 * Builds the chip tags in the recent-searches bar.
 */
function renderRecentSearches() {
  if (recentCities.length === 0) {
    recentSection.hidden = true;
    return;
  }

  // Clear existing tags
  recentTags.innerHTML = "";

  // Create one chip per city
  recentCities.forEach((city) => {
    const chip = document.createElement("button");
    chip.className = "tag-chip";
    chip.textContent = city;
    chip.setAttribute("aria-label", `Search ${city}`);

    // Clicking a chip re-searches that city
    chip.addEventListener("click", () => {
      cityInput.value = city;
      getWeatherForCity(city);
    });

    recentTags.appendChild(chip);
  });

  recentSection.hidden = false;
}

/**
 * clearSearchHistory()
 * Removes all saved cities from state and storage.
 */
function clearSearchHistory() {
  recentCities = [];
  saveToStorage(HISTORY_KEY, recentCities);
  renderRecentSearches();
}

/* ============================================================
   8. DARK / LIGHT THEME
   ============================================================ */

/**
 * toggleTheme()
 * Flips between "dark" and "light" on the <html> element,
 * and persists the preference.
 */
function toggleTheme() {
  const html  = document.documentElement;
  const theme = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", theme);
  saveToStorage(THEME_KEY, theme);
}

/**
 * applySavedTheme()
 * Reads the saved theme from localStorage and applies it.
 */
function applySavedTheme() {
  const saved = loadFromStorage(THEME_KEY);
  if (saved) {
    document.documentElement.setAttribute("data-theme", saved);
  }
}

/* ============================================================
   9. LIVE CLOCK  (local machine time, shown as subtitle)
   ============================================================ */

/**
 * updateClock()
 * Updates the time displayed on the weather card ONLY if it is
 * already visible (so the user sees their local clock ticking).
 * The card's date/time fields are overwritten from the API data;
 * we only tick when no API fetch is in progress.
 */
function updateClock() {
  // Only run if the weather card is currently hidden (empty state)
  // — avoids overwriting the city-specific UTC time with local time.
  if (!weatherCard.hidden) return;

  // (Optional) you could show a live clock in the header here.
}

/* ============================================================
   10. UI STATE HELPERS
   ============================================================ */

/** Show the loading spinner, hide other sections */
function showLoader() {
  loader.hidden       = false;
  weatherCard.hidden  = true;
  emptyState.hidden   = true;
  hideError();
}

/** Hide the loading spinner */
function hideLoader() {
  loader.hidden = true;
}

/** Reveal the weather card */
function showWeatherCard() {
  weatherCard.hidden = false;
  emptyState.hidden  = true;
  loader.hidden      = true;

  // Re-trigger the CSS card-reveal animation by removing and re-adding the class
  weatherCard.style.animation = "none";
  // Force reflow
  void weatherCard.offsetWidth; // eslint-disable-line no-void
  weatherCard.style.animation = "";
}

/**
 * showError()
 * Displays an error message below the search bar.
 * @param {string} msg
 */
function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.hidden      = false;
  loader.hidden        = true;
}

/** Hides the error message */
function hideError() {
  errorMsg.hidden = true;
}

/**
 * shakeInput()
 * Gives the input a brief shake animation when empty on submit.
 */
function shakeInput() {
  cityInput.classList.remove("shake");
  void cityInput.offsetWidth; // reflow to restart animation
  cityInput.classList.add("shake");
  cityInput.addEventListener("animationend", () => cityInput.classList.remove("shake"), { once: true });
}

/* ============================================================
   11. LOCAL STORAGE HELPERS
   ============================================================ */

/**
 * saveToStorage()
 * @param {string} key
 * @param {*} value  - Will be JSON-serialised
 */
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage might be full or disabled (private mode) — fail silently
  }
}

/**
 * loadFromStorage()
 * @param {string} key
 * @returns {*} Parsed value, or null
 */
function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
