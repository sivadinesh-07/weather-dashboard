# 🌤️ Weather Dashboard

> A professional, portfolio-grade Weather Dashboard app — built with vanilla HTML, CSS & JavaScript — fetching live data from the OpenWeatherMap API.

![Weather Dashboard Preview](assets/images/preview.png)

---

## 🚀 Live Features

| Feature | Description |
|---|---|
| 🔍 City Search | Type any city name and get instant weather |
| 📍 Current Location | One-click GPS-based weather |
| 🕐 Recent Searches | Last 5 cities saved, clickable chips |
| 🌙 Dark / Light Mode | Toggle with persistence via localStorage |
| ⌨️ Enter Key Support | Press Enter to search |
| 📱 Fully Responsive | Mobile · Tablet · Desktop |
| ✨ Glassmorphism UI | Frosted glass cards with gradient backgrounds |
| ⚠️ Error Handling | Empty input · City not found · API errors |
| 🔄 Loading Spinner | Smooth loading state while fetching |

---

## 📁 Project Structure

```
Weather-Dashboard/
│
├── index.html              ← Main page (semantic HTML5)
│
├── css/
│   ├── style.css           ← Core styles, CSS variables, components
│   └── responsive.css      ← Media queries (mobile/tablet/desktop)
│
├── js/
│   ├── api.js              ← All OpenWeatherMap API calls
│   └── script.js           ← App logic, DOM, state management
│
├── assets/
│   ├── images/             ← Background / preview images
│   └── icons/              ← Custom icons (optional)
│
└── README.md
```

---

## ⚙️ Setup & Usage

### 1. Get Your Free API Key

1. Sign up at [openweathermap.org](https://openweathermap.org/api) (free)
2. Go to **My Profile → API Keys**
3. Copy your key

### 2. Add Your API Key

Open `js/api.js` and replace the placeholder:

```js
// Before
const API_KEY = "YOUR_OPENWEATHER_API_KEY";

// After
const API_KEY = "a1b2c3d4e5f6...your_real_key...";
```

### 3. Open the App

Simply double-click `index.html` or serve it with a local server:

```bash
# Using VS Code Live Server (recommended)
# Right-click index.html → Open with Live Server

# Using Python
python -m http.server 8080

# Using Node.js npx
npx serve .
```

---

## 🌡️ Data Displayed

- **City Name** & **Country**
- **Current Temperature** (°C)
- **Weather Condition** (e.g., Clear Sky)
- **Weather Icon**
- **Feels Like** temperature
- **Humidity** (%)
- **Wind Speed** (m/s)
- **Atmospheric Pressure** (hPa)
- **Local Date & Time** (based on city timezone)

---

## 🛠️ Tech Stack

| Tech | Purpose |
|---|---|
| **HTML5** | Semantic structure, ARIA accessibility |
| **CSS3** | CSS Variables, Flexbox, Grid, Glassmorphism |
| **JavaScript ES6+** | Async/Await, Fetch API, LocalStorage |
| **OpenWeatherMap API** | Real-time weather data |
| **Google Fonts (Inter)** | Modern typography |

---

## 🎨 Design Highlights

- **Glassmorphism** — `backdrop-filter: blur()` cards
- **Gradient Background** — Animated floating orbs
- **Dark / Light Mode** — Smooth CSS variable transitions
- **Micro-animations** — Card reveal, icon bounce, shimmer stripe
- **Responsive Grid** — 4-col stats on desktop → 2-col on tablet → 1-col on mobile

---

## 📄 License

MIT — free to use, modify, and distribute.

---

## 🙌 Acknowledgements

- [OpenWeatherMap](https://openweathermap.org/) for the free weather API
- [Google Fonts](https://fonts.google.com/) for the Inter typeface
