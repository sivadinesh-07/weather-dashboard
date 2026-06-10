/* ============================================================
   Weather Dashboard — api.js
   All OpenWeatherMap API calls live here.
   ============================================================ */

"use strict";

/* ============================================================
   CONFIGURATION
   ============================================================
   Replace "YOUR_OPENWEATHER_API_KEY" with your real key from:
   https://home.openweathermap.org/api_keys
   (Free tier is sufficient — sign up takes ~2 minutes)
   ============================================================ */
const API_KEY  = "d6baed7b144c49069779b45ede52db26";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const UNITS    = "metric"; // "imperial" for °F, "metric" for °C

/* ============================================================
   fetchWeatherByCity()
   ————————————————————————————————————————————————
   Fetches current weather for a given city name.
   @param  {string} city  - e.g. "London"
   @returns {Promise<Object>} OpenWeatherMap current-weather response
   @throws  {Error} with a human-readable message
   ============================================================ */
async function fetchWeatherByCity(city) {
  // Build the request URL
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}`;

  try {
    const response = await fetch(url);

    // Handle HTTP errors returned by the API
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      handleApiError(response.status, errorData.message);
    }

    // Parse and return the JSON payload
    return await response.json();

  } catch (error) {
    // Re-throw errors that we already formatted, otherwise wrap them
    if (error instanceof WeatherError) throw error;
    throw new WeatherError("Network error. Please check your internet connection.");
  }
}

/* ============================================================
   fetchWeatherByCoords()
   ————————————————————————————————————————————————
   Fetches current weather using latitude & longitude.
   Used by the Geolocation (current location) feature.
   @param  {number} lat - Latitude
   @param  {number} lon - Longitude
   @returns {Promise<Object>} OpenWeatherMap current-weather response
   @throws  {Error} with a human-readable message
   ============================================================ */
async function fetchWeatherByCoords(lat, lon) {
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      handleApiError(response.status, errorData.message);
    }

    return await response.json();

  } catch (error) {
    if (error instanceof WeatherError) throw error;
    throw new WeatherError("Network error. Please check your internet connection.");
  }
}

/* ============================================================
   getWeatherIconUrl()
   ————————————————————————————————————————————————
   Converts an OWM icon code (e.g. "01d") to a full image URL.
   We use the @2x (retina) size for crisp rendering.
   @param  {string} iconCode
   @returns {string} Image URL
   ============================================================ */
function getWeatherIconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

/* ============================================================
   handleApiError()
   ————————————————————————————————————————————————
   Maps HTTP status codes to friendly user messages.
   @param  {number} status     - HTTP status code
   @param  {string} [apiMsg]   - Optional message from the API
   @throws {WeatherError}
   ============================================================ */
function handleApiError(status, apiMsg) {
  const messages = {
    400: "Invalid request. Please enter a valid city name.",
    401: "Invalid API key. Please check your OpenWeatherMap key.",
    404: "City not found. Please check the spelling and try again.",
    429: "Too many requests. Please wait a moment and try again.",
    500: "Weather service is temporarily unavailable. Try again later.",
    503: "Weather service is temporarily unavailable. Try again later.",
  };

  const msg = messages[status] || apiMsg || `Unexpected error (HTTP ${status}).`;
  throw new WeatherError(msg);
}

/* ============================================================
   WeatherError  (Custom Error Class)
   ————————————————————————————————————————————————
   Lets us distinguish our formatted errors from generic ones.
   ============================================================ */
class WeatherError extends Error {
  constructor(message) {
    super(message);
    this.name = "WeatherError";
  }
}
