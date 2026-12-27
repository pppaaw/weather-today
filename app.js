(() => {
  "use strict";

  const STORAGE_KEYS = {
    location: "weather_today_location_v1",
    unit: "weather_today_unit_v1",
  };

  const QUICK_CITIES = [
    { name: "Tokyo", region: "Japan", latitude: 35.6762, longitude: 139.6503 },
    { name: "New York", region: "United States", latitude: 40.7128, longitude: -74.006 },
    { name: "London", region: "United Kingdom", latitude: 51.5072, longitude: -0.1276 },
    { name: "Beijing", region: "China", latitude: 39.9042, longitude: 116.4074 },
    { name: "Paris", region: "France", latitude: 48.8566, longitude: 2.3522 },
    { name: "Sydney", region: "Australia", latitude: -33.8688, longitude: 151.2093 },
  ];

  // WMO Weather interpretation codes
  const WMO_CODES = {
    0: { label: "Clear Sky", icon: "clear", themeDay: "clear-day", themeNight: "clear-night" },
    1: { label: "Mainly Clear", icon: "partly", themeDay: "clear-day", themeNight: "clear-night" },
    2: { label: "Partly Cloudy", icon: "partly", themeDay: "clear-day", themeNight: "clear-night" },
    3: { label: "Overcast", icon: "cloudy", themeDay: "cloudy", themeNight: "cloudy" },
    45: { label: "Foggy", icon: "fog", themeDay: "fog", themeNight: "fog" },
    48: { label: "Freezing Fog", icon: "fog", themeDay: "fog", themeNight: "fog" },
    51: { label: "Light Drizzle", icon: "rain", themeDay: "rain", themeNight: "rain" },
    53: { label: "Moderate Drizzle", icon: "rain", themeDay: "rain", themeNight: "rain" },
    55: { label: "Dense Drizzle", icon: "rain", themeDay: "rain", themeNight: "rain" },
    56: { label: "Freezing Drizzle", icon: "rain", themeDay: "rain", themeNight: "rain" },
    57: { label: "Heavy Freezing Drizzle", icon: "rain", themeDay: "rain", themeNight: "rain" },
    61: { label: "Light Rain", icon: "rain", themeDay: "rain", themeNight: "rain" },
    63: { label: "Moderate Rain", icon: "rain", themeDay: "rain", themeNight: "rain" },
    65: { label: "Heavy Rain", icon: "rain-heavy", themeDay: "rain", themeNight: "rain" },
    66: { label: "Light Freezing Rain", icon: "rain", themeDay: "rain", themeNight: "rain" },
    67: { label: "Heavy Freezing Rain", icon: "rain-heavy", themeDay: "rain", themeNight: "rain" },
    71: { label: "Light Snow", icon: "snow", themeDay: "snow", themeNight: "snow" },
    73: { label: "Moderate Snow", icon: "snow", themeDay: "snow", themeNight: "snow" },
    75: { label: "Heavy Snow", icon: "snow", themeDay: "snow", themeNight: "snow" },
    77: { label: "Snow Grains", icon: "snow", themeDay: "snow", themeNight: "snow" },
    80: { label: "Light Rain Showers", icon: "rain", themeDay: "rain", themeNight: "rain" },
    81: { label: "Rain Showers", icon: "rain", themeDay: "rain", themeNight: "rain" },
    82: { label: "Heavy Rain Showers", icon: "rain-heavy", themeDay: "rain", themeNight: "rain" },
    85: { label: "Light Snow Showers", icon: "snow", themeDay: "snow", themeNight: "snow" },
    86: { label: "Heavy Snow Showers", icon: "snow", themeDay: "snow", themeNight: "snow" },
    95: { label: "Thunderstorm", icon: "storm", themeDay: "storm", themeNight: "storm" },
    96: { label: "Thunderstorm with Hail", icon: "storm", themeDay: "storm", themeNight: "storm" },
    99: { label: "Severe Thunderstorm", icon: "storm", themeDay: "storm", themeNight: "storm" },
  };

  const state = {
    unit: loadSavedUnit(),
    location: loadSavedLocation(),
    weather: null,
    searchResults: [],
    activeResultIdx: -1,
    searchTimer: null,
    searchAbort: null,
  };

  // DOM References
  const dom = {
    todayDate: document.getElementById("today-date"),
    citySearch: document.getElementById("city-search"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    searchResults: document.getElementById("search-results"),
    locateBtn: document.getElementById("locate-btn"),
    unitC: document.getElementById("unit-c"),
    unitF: document.getElementById("unit-f"),
    refreshBtn: document.getElementById("refresh-btn"),
    quickCities: document.getElementById("quick-cities"),
    statusBanner: document.getElementById("status-banner"),
    mainContent: document.getElementById("main-content"),

    cityHeading: document.getElementById("city-heading"),
    locationSubtitle: document.getElementById("location-subtitle"),
    localTime: document.getElementById("local-time"),
    updatedAt: document.getElementById("updated-at"),
    currentIcon: document.getElementById("current-icon"),
    currentTemp: document.getElementById("current-temp"),
    conditionLabel: document.getElementById("condition-label"),
    feelsLike: document.getElementById("feels-like"),
    todayHigh: document.getElementById("today-high"),
    todayLow: document.getElementById("today-low"),
    dailySummary: document.getElementById("daily-summary"),
    adviceChips: document.getElementById("advice-chips"),

    metricPrecip: document.getElementById("metric-precip"),
    metricPrecipSub: document.getElementById("metric-precip-sub"),
    metricHumidity: document.getElementById("metric-humidity"),
    metricHumiditySub: document.getElementById("metric-humidity-sub"),
    metricWind: document.getElementById("metric-wind"),
    metricWindSub: document.getElementById("metric-wind-sub"),
    metricUv: document.getElementById("metric-uv"),
    metricUvSub: document.getElementById("metric-uv-sub"),
    metricPressure: document.getElementById("metric-pressure"),
    metricPressureSub: document.getElementById("metric-pressure-sub"),
    metricSunrise: document.getElementById("metric-sunrise"),
    metricSunset: document.getElementById("metric-sunset"),
    daylightProgress: document.getElementById("daylight-progress"),
    metricDaylightSub: document.getElementById("metric-daylight-sub"),

    hourlyChart: document.getElementById("hourly-chart"),
    hourlyList: document.getElementById("hourly-list"),
    weeklyList: document.getElementById("weekly-list"),
  };

  function loadSavedUnit() {
    try {
      const u = localStorage.getItem(STORAGE_KEYS.unit);
      return u === "F" ? "F" : "C";
    } catch {
      return "C";
    }
  }

  function loadSavedLocation() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.location);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.latitude === "number" && typeof parsed.longitude === "number" && parsed.name) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return QUICK_CITIES[0];
  }

  function saveUnit(unit) {
    try {
      localStorage.setItem(STORAGE_KEYS.unit, unit);
    } catch {
      // Ignore storage errors
    }
  }

  function saveLocation(loc) {
    try {
      localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
    } catch {
      // Ignore storage errors
    }
  }

  // Formatting & Conversions
  function toDisplayTemp(tempC) {
    if (tempC == null || Number.isNaN(tempC)) return "--";
    const val = state.unit === "F" ? (tempC * 9) / 5 + 32 : tempC;
    return Math.round(val);
  }

  function formatTemp(tempC) {
    return `${toDisplayTemp(tempC)}°`;
  }

  function formatSpeed(kmh) {
    if (kmh == null || Number.isNaN(kmh)) return "--";
    if (state.unit === "F") {
      return `${Math.round(kmh * 0.621371)} mph`;
    }
    return `${Math.round(kmh)} km/h`;
  }

  function windCompass(deg) {
    if (deg == null || Number.isNaN(deg)) return "--";
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  }

  function uvCategory(uv) {
    if (uv == null) return "Unknown";
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
  }

  function humidityComfort(rh) {
    if (rh == null) return "";
    if (rh < 30) return "Dry air";
    if (rh <= 60) return "Comfortable";
    if (rh <= 75) return "Slightly humid";
    return "Muggy";
  }

  function getWeatherMeta(code) {
    return WMO_CODES[code] || { label: "Changing Skies", icon: "partly", themeDay: "cloudy", themeNight: "clear-night" };
  }

  // Inline SVG weather icon factory
  function weatherIconSvg(kind, isDay = true) {
    const sun = `
      <circle cx="32" cy="32" r="12" fill="#fde047"/>
      <g stroke="#fde047" stroke-width="3.2" stroke-linecap="round">
        <line x1="32" y1="8" x2="32" y2="14"/>
        <line x1="32" y1="50" x2="32" y2="56"/>
        <line x1="8" y1="32" x2="14" y2="32"/>
        <line x1="50" y1="32" x2="56" y2="32"/>
        <line x1="15" y1="15" x2="19.5" y2="19.5"/>
        <line x1="44.5" y1="44.5" x2="49" y2="49"/>
        <line x1="49" y1="15" x2="44.5" y2="19.5"/>
        <line x1="19.5" y1="44.5" x2="15" y2="49"/>
      </g>`;

    const moon = `
      <path d="M40.5 14.5A17 17 0 1 0 49.5 41.5 13.5 13.5 0 0 1 40.5 14.5Z" fill="#e2e8f0"/>
      <circle cx="46" cy="20" r="2" fill="#fde047"/>
      <circle cx="51" cy="28" r="1.4" fill="#fde047"/>`;

    const cloud = `
      <path d="M19 45h27a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 21.5 22a11 11 0 0 0-2.5 23Z" fill="#f1f5f9"/>`;

    switch (kind) {
      case "clear":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${isDay ? sun : moon}</svg>`;
      case "partly":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          ${isDay
            ? `<circle cx="24" cy="24" r="9.5" fill="#fde047"/>
               <g stroke="#fde047" stroke-width="2.6" stroke-linecap="round">
                 <line x1="24" y1="8" x2="24" y2="11"/>
                 <line x1="8" y1="24" x2="11" y2="24"/>
                 <line x1="12.7" y1="12.7" x2="15" y2="15"/>
                 <line x1="35.3" y1="12.7" x2="33" y2="15"/>
               </g>`
            : `<path d="M26 11a11 11 0 1 0 9 16 9 9 0 0 1-9-16Z" fill="#cbd5e1"/>`}
          <path d="M21 48h25a9 9 0 0 0 1.2-17.9A12 12 0 0 0 24 27.5 9.5 9.5 0 0 0 21 48Z" fill="#f8fafc"/>
        </svg>`;
      case "cloudy":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M25 36h22a8 8 0 0 0 1-15.9A10.5 10.5 0 0 0 27.5 18 8.5 8.5 0 0 0 25 36Z" fill="#cbd5e1"/>
          ${cloud}
        </svg>`;
      case "fog":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 35h28a8.5 8.5 0 0 0 1.2-16.9A11.5 11.5 0 0 0 24.5 15 9.5 9.5 0 0 0 18 35Z" fill="#e2e8f0"/>
          <g stroke="#cbd5e1" stroke-width="3.2" stroke-linecap="round">
            <line x1="14" y1="42" x2="50" y2="42"/>
            <line x1="18" y1="49" x2="46" y2="49"/>
          </g>
        </svg>`;
      case "rain":
      case "rain-heavy":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 38h28a9 9 0 0 0 1.2-17.9A12 12 0 0 0 24 17.5 10 10 0 0 0 18 38Z" fill="#e2e8f0"/>
          <g stroke="#7dd3fc" stroke-width="3.2" stroke-linecap="round">
            <line x1="22" y1="44" x2="19" y2="53"/>
            <line x1="32" y1="44" x2="29" y2="55"/>
            <line x1="42" y1="44" x2="39" y2="53"/>
            ${kind === "rain-heavy" ? `<line x1="27" y1="46" x2="24" y2="56"/><line x1="37" y1="46" x2="34" y2="56"/>` : ""}
          </g>
        </svg>`;
      case "snow":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 38h28a9 9 0 0 0 1.2-17.9A12 12 0 0 0 24 17.5 10 10 0 0 0 18 38Z" fill="#f1f5f9"/>
          <g fill="#bae6fd">
            <circle cx="22" cy="46" r="2.8"/>
            <circle cx="32" cy="51" r="2.8"/>
            <circle cx="42" cy="46" r="2.8"/>
            <circle cx="27" cy="55" r="2.2"/>
            <circle cx="38" cy="55" r="2.2"/>
          </g>
        </svg>`;
      case "storm":
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 37h28a9 9 0 0 0 1.2-17.9A12 12 0 0 0 24 16.5 10 10 0 0 0 18 37Z" fill="#cbd5e1"/>
          <polygon points="34,37 25,49 32,49 29,59 41,45 34,45" fill="#fde047"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${cloud}</svg>`;
    }
  }

  // Plain-English Summary & Recommendations
  function buildDailySummary(weather, loc) {
    const cur = weather.current;
    const daily = weather.daily;
    const meta = getWeatherMeta(cur.weather_code);
    const high = daily.temperature_2m_max[0];
    const low = daily.temperature_2m_min[0];
    const rainProb = daily.precipitation_probability_max[0] ?? 0;
    const uvMax = daily.uv_index_max[0] ?? 0;
    const wind = cur.wind_speed_10m ?? 0;

    let tempFeel;
    if (cur.temperature_2m <= 2) tempFeel = "Freezing";
    else if (cur.temperature_2m <= 10) tempFeel = "Chilly";
    else if (cur.temperature_2m <= 18) tempFeel = "Cool and crisp";
    else if (cur.temperature_2m <= 25) tempFeel = "Pleasant and mild";
    else if (cur.temperature_2m <= 31) tempFeel = "Warm";
    else tempFeel = "Hot";

    const rainNote =
      rainProb >= 60
        ? `Expect a high chance of precipitation (${rainProb}%) today — keep an umbrella handy.`
        : rainProb >= 30
        ? `There is a ${rainProb}% chance of passing showers today.`
        : "Little to no rain is expected today.";

    const windNote =
      wind >= 30
        ? ` Gusty winds around ${formatSpeed(wind)} will make it feel brisker.`
        : wind >= 18
        ? ` A noticeable breeze at ${formatSpeed(wind)}.`
        : "";

    const summary = `${tempFeel} in ${loc.name} right now with ${meta.label.toLowerCase()}. Today's temperature ranges from ${formatTemp(low)} to ${formatTemp(high)}. ${rainNote}${windNote}`;

    const chips = [];
    if (cur.apparent_temperature <= 8) chips.push("🧥 Heavy coat weather");
    else if (cur.apparent_temperature <= 16) chips.push("🧣 Light jacket recommended");
    else if (cur.apparent_temperature >= 28) chips.push("💧 Stay hydrated");
    else chips.push("👕 Comfortable layers");

    if (rainProb >= 40) chips.push("☔ Bring an umbrella");
    if (uvMax >= 6) chips.push("🕶 High UV — use sunscreen");
    else if (uvMax >= 3) chips.push("☀ Moderate UV midday");
    if (wind >= 25) chips.push("💨 Windy outside");
    if ([71, 73, 75, 77, 85, 86].includes(cur.weather_code)) chips.push("❄ Snowy conditions");

    return { summary, chips };
  }

  // Time Helpers using Open-Meteo local ISO strings (YYYY-MM-DDTHH:MM)
  function extractTimeHM(isoString) {
    if (!isoString) return "--:--";
    const part = isoString.split("T")[1];
    return part ? part.slice(0, 5) : "--:--";
  }

  function formatHourLabel(isoString, isNow) {
    if (isNow) return "Now";
    const hm = extractTimeHM(isoString);
    const hour = Number(hm.split(":")[0]);
    if (Number.isNaN(hour)) return hm;
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12} ${suffix}`;
  }

  function formatDayName(dateStr, idx) {
    if (idx === 0) return "Today";
    if (idx === 1) return "Tomorrow";
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  }

  function computeDaylightProgress(currentIso, sunriseIso, sunsetIso) {
    if (!currentIso || !sunriseIso || !sunsetIso) {
      return { pct: 0, label: "Daylight unavailable" };
    }
    const toMins = (iso) => {
      const [h, m] = extractTimeHM(iso).split(":").map(Number);
      return h * 60 + m;
    };
    const nowM = toMins(currentIso);
    const riseM = toMins(sunriseIso);
    const setM = toMins(sunsetIso);
    const span = Math.max(1, setM - riseM);
    const hours = Math.floor(span / 60);
    const mins = span % 60;

    if (nowM < riseM) {
      return { pct: 0, label: `Before sunrise · ${hours}h ${mins}m day` };
    }
    if (nowM > setM) {
      return { pct: 100, label: `After sunset · ${hours}h ${mins}m day` };
    }
    const pct = Math.round(((nowM - riseM) / span) * 100);
    return { pct, label: `${hours}h ${mins}m of daylight` };
  }

  // Rendering
  function renderQuickCities() {
    dom.quickCities.innerHTML = "";
    QUICK_CITIES.forEach((city) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "city-chip";
      if (
        state.location &&
        Math.abs(state.location.latitude - city.latitude) < 0.05 &&
        Math.abs(state.location.longitude - city.longitude) < 0.05
      ) {
        btn.classList.add("active");
      }
      btn.textContent = city.name;
      btn.addEventListener("click", () => selectLocation(city));
      dom.quickCities.appendChild(btn);
    });
  }

  function showBanner(message, isError = false, withRetry = false) {
    dom.statusBanner.className = `status-banner${isError ? " error" : ""}`;
    dom.statusBanner.innerHTML = "";

    const text = document.createElement("span");
    text.textContent = message;
    dom.statusBanner.appendChild(text);

    if (withRetry) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "retry-btn";
      btn.textContent = "Retry";
      btn.addEventListener("click", () => fetchWeather(state.location));
      dom.statusBanner.appendChild(btn);
    }
  }

  function hideBanner() {
    dom.statusBanner.classList.add("hidden");
  }

  function renderHourlySparkline(hours) {
    if (!hours.length) {
      dom.hourlyChart.innerHTML = "";
      return;
    }
    const temps = hours.map((h) => toDisplayTemp(h.tempC));
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const range = Math.max(1, maxT - minT);

    const width = 800;
    const height = 76;
    const padX = 24;
    const padTop = 20;
    const padBottom = 10;
    const usableH = height - padTop - padBottom;

    const points = temps.map((t, i) => {
      const x = padX + (i / Math.max(1, temps.length - 1)) * (width - padX * 2);
      const y = padTop + usableH - ((t - minT) / range) * usableH;
      return { x, y, t };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${height} L${points[0].x.toFixed(1)},${height} Z`;

    const maxIdx = temps.indexOf(maxT);
    const minIdx = temps.indexOf(minT);
    const markers = [maxIdx, minIdx]
      .filter((idx, i, arr) => arr.indexOf(idx) === i)
      .map((idx) => {
        const p = points[idx];
        return `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#fde047" />
          <text x="${p.x.toFixed(1)}" y="${Math.max(13, p.y - 8).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700">${p.t}°</text>
        `;
      })
      .join("");

    dom.hourlyChart.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%">
        <defs>
          <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#fde047" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#tempAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        ${markers}
      </svg>`;
  }

  function renderWeather() {
    const weather = state.weather;
    const loc = state.location;
    if (!weather || !loc) return;

    const cur = weather.current;
    const daily = weather.daily;
    const hourly = weather.hourly;
    const isDay = cur.is_day === 1;
    const meta = getWeatherMeta(cur.weather_code);

    // Dynamic sky theme
    document.body.dataset.theme = isDay ? meta.themeDay : meta.themeNight;

    // Header date & city info
    const todayDateStr = daily.time[0];
    if (todayDateStr) {
      const [y, m, d] = todayDateStr.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      dom.todayDate.textContent = dt.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      });
    }

    dom.cityHeading.textContent = loc.name;
    dom.locationSubtitle.textContent = loc.region
      ? `${loc.region} · ${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`
      : `${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`;

    dom.localTime.textContent = `${extractTimeHM(cur.time)} local`;
    dom.updatedAt.textContent = `Timezone: ${weather.timezone_abbreviation || weather.timezone || "Local"}`;

    // Hero numbers
    dom.currentIcon.innerHTML = weatherIconSvg(meta.icon, isDay);
    dom.currentTemp.textContent = formatTemp(cur.temperature_2m);
    dom.conditionLabel.textContent = meta.label;
    dom.feelsLike.textContent = formatTemp(cur.apparent_temperature);
    dom.todayHigh.textContent = formatTemp(daily.temperature_2m_max[0]);
    dom.todayLow.textContent = formatTemp(daily.temperature_2m_min[0]);

    // Natural language summary
    const { summary, chips } = buildDailySummary(weather, loc);
    dom.dailySummary.textContent = summary;
    dom.adviceChips.innerHTML = "";
    chips.forEach((chipText) => {
      const span = document.createElement("span");
      span.className = "advice-chip";
      span.textContent = chipText;
      dom.adviceChips.appendChild(span);
    });

    // Key metrics
    const rainChance = daily.precipitation_probability_max[0] ?? 0;
    const rainSum = daily.precipitation_sum[0] ?? 0;
    dom.metricPrecip.textContent = `${rainChance}%`;
    dom.metricPrecipSub.textContent = rainSum > 0 ? `${rainSum.toFixed(1)} mm expected` : "Dry conditions";

    dom.metricHumidity.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
    dom.metricHumiditySub.textContent = humidityComfort(cur.relative_humidity_2m);

    dom.metricWind.textContent = formatSpeed(cur.wind_speed_10m);
    dom.metricWindSub.textContent = `From ${windCompass(cur.wind_direction_10m)} (${Math.round(cur.wind_direction_10m)}°)`;

    const uvMax = daily.uv_index_max[0] ?? 0;
    dom.metricUv.textContent = uvMax.toFixed(1);
    dom.metricUvSub.textContent = `${uvCategory(uvMax)} peak today`;

    dom.metricPressure.textContent = `${Math.round(cur.surface_pressure)} hPa`;
    dom.metricPressureSub.textContent = cur.surface_pressure >= 1015 ? "High pressure" : cur.surface_pressure <= 1005 ? "Low pressure" : "Steady pressure";

    const sunriseIso = daily.sunrise[0];
    const sunsetIso = daily.sunset[0];
    dom.metricSunrise.textContent = extractTimeHM(sunriseIso);
    dom.metricSunset.textContent = extractTimeHM(sunsetIso);
    const daylight = computeDaylightProgress(cur.time, sunriseIso, sunsetIso);
    dom.daylightProgress.style.width = `${daylight.pct}%`;
    dom.metricDaylightSub.textContent = daylight.label;

    // Next 24 hours starting at current local hour
    const currentHourPrefix = cur.time.slice(0, 13);
    let startIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    const next24 = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, hourly.time.length); i++) {
      next24.push({
        time: hourly.time[i],
        tempC: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        rainProb: hourly.precipitation_probability[i] ?? 0,
        isDay: hourly.is_day[i] === 1,
      });
    }

    renderHourlySparkline(next24);

    dom.hourlyList.innerHTML = "";
    next24.forEach((h, idx) => {
      const hMeta = getWeatherMeta(h.code);
      const item = document.createElement("div");
      item.className = `hour-item${idx === 0 ? " is-now" : ""}`;
      item.innerHTML = `
        <span class="hour-time">${formatHourLabel(h.time, idx === 0)}</span>
        <span class="hour-icon">${weatherIconSvg(hMeta.icon, h.isDay)}</span>
        <span class="hour-temp">${formatTemp(h.tempC)}</span>
        <span class="hour-rain">${h.rainProb >= 15 ? `💧 ${h.rainProb}%` : ""}</span>
      `;
      dom.hourlyList.appendChild(item);
    });

    // 7-day forecast
    const weekMin = Math.min(...daily.temperature_2m_min);
    const weekMax = Math.max(...daily.temperature_2m_max);
    const weekSpan = Math.max(1, weekMax - weekMin);

    dom.weeklyList.innerHTML = "";
    daily.time.forEach((dayStr, i) => {
      const dMeta = getWeatherMeta(daily.weather_code[i]);
      const low = daily.temperature_2m_min[i];
      const high = daily.temperature_2m_max[i];
      const rain = daily.precipitation_probability_max[i] ?? 0;
      const leftPct = ((low - weekMin) / weekSpan) * 100;
      const widthPct = Math.max(8, ((high - low) / weekSpan) * 100);

      const li = document.createElement("li");
      li.className = `day-row${i === 0 ? " is-today" : ""}`;
      li.innerHTML = `
        <span class="day-name">${formatDayName(dayStr, i)}</span>
        <span class="day-icon">${weatherIconSvg(dMeta.icon, true)}</span>
        <span class="day-desc">${dMeta.label}</span>
        <div class="day-bar-wrap">
          <span class="day-low">${formatTemp(low)}</span>
          <div class="temp-bar-track" aria-hidden="true">
            <div class="temp-bar-fill" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%"></div>
          </div>
          <span class="day-high">${formatTemp(high)}</span>
        </div>
        <span class="day-rain">${rain >= 15 ? `💧 ${rain}%` : "Dry"}</span>
      `;
      dom.weeklyList.appendChild(li);
    });

    document.title = `${formatTemp(cur.temperature_2m)} ${loc.name} · Weather Today`;
    renderQuickCities();
  }

  // API Fetching
  async function fetchWeather(loc) {
    dom.mainContent.classList.add("loading");
    dom.refreshBtn.classList.add("spinning");
    hideBanner();

    const params = new URLSearchParams({
      latitude: String(loc.latitude),
      longitude: String(loc.longitude),
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "is_day",
        "precipitation",
        "weather_code",
        "surface_pressure",
        "wind_speed_10m",
        "wind_direction_10m",
      ].join(","),
      hourly: ["temperature_2m", "precipitation_probability", "weather_code", "is_day"].join(","),
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "sunrise",
        "sunset",
        "uv_index_max",
        "precipitation_sum",
        "precipitation_probability_max",
      ].join(","),
      timezone: "auto",
      forecast_days: "7",
    });

    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Forecast service responded with ${response.status}`);
      }
      const data = await response.json();
      state.weather = data;
      renderWeather();
    } catch (err) {
      showBanner(`Unable to load live weather for ${loc.name}: ${err.message}`, true, true);
    } finally {
      dom.mainContent.classList.remove("loading");
      dom.refreshBtn.classList.remove("spinning");
    }
  }

  async function searchCities(query) {
    if (state.searchAbort) {
      state.searchAbort.abort();
    }
    state.searchAbort = new AbortController();

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
    try {
      const res = await fetch(url, { signal: state.searchAbort.signal });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      state.searchResults = (data.results || []).map((r) => ({
        name: r.name,
        region: [r.admin1, r.country].filter(Boolean).join(", "),
        latitude: r.latitude,
        longitude: r.longitude,
      }));
      state.activeResultIdx = -1;
      renderSearchDropdown();
    } catch (err) {
      if (err.name !== "AbortError") {
        state.searchResults = [];
        renderSearchDropdown("Could not search cities right now.");
      }
    }
  }

  function renderSearchDropdown(emptyMsg = null) {
    dom.searchResults.innerHTML = "";

    if (emptyMsg || state.searchResults.length === 0) {
      const li = document.createElement("li");
      li.className = "search-empty";
      li.textContent = emptyMsg || "No matching cities found.";
      dom.searchResults.appendChild(li);
    } else {
      state.searchResults.forEach((city, idx) => {
        const li = document.createElement("li");
        li.className = "search-option";
        li.role = "option";
        li.setAttribute("aria-selected", String(idx === state.activeResultIdx));
        li.innerHTML = `
          <span class="search-option-name"></span>
          <span class="search-option-region"></span>
        `;
        li.querySelector(".search-option-name").textContent = city.name;
        li.querySelector(".search-option-region").textContent = city.region;
        li.addEventListener("mousedown", (e) => {
          e.preventDefault();
          selectLocation(city);
          closeSearchDropdown();
          dom.citySearch.value = "";
          dom.clearSearchBtn.classList.add("hidden");
        });
        dom.searchResults.appendChild(li);
      });
    }

    dom.searchResults.classList.remove("hidden");
    dom.citySearch.setAttribute("aria-expanded", "true");
  }

  function closeSearchDropdown() {
    dom.searchResults.classList.add("hidden");
    dom.citySearch.setAttribute("aria-expanded", "false");
    state.activeResultIdx = -1;
  }

  function selectLocation(loc) {
    state.location = loc;
    saveLocation(loc);
    renderQuickCities();
    fetchWeather(loc);
  }

  async function reverseGeocode(lat, lon) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Reverse geocode failed");
      const data = await res.json();
      const name = data.city || data.locality || data.principalSubdivision || "Your Location";
      const region = [data.principalSubdivision !== name ? data.principalSubdivision : "", data.countryName]
        .filter(Boolean)
        .join(", ");
      return { name, region, latitude: lat, longitude: lon };
    } catch {
      return { name: "Your Location", region: "Current Coordinates", latitude: lat, longitude: lon };
    }
  }

  function locateUser() {
    if (!navigator.geolocation) {
      showBanner("Geolocation is not supported by this browser. Try searching for your city instead.", true);
      return;
    }

    showBanner("Detecting your current location…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        hideBanner();
        selectLocation(loc);
      },
      (err) => {
        const reasons = {
          1: "Location permission was denied. Please search for your city above.",
          2: "Your location could not be determined right now.",
          3: "Location lookup timed out. Please try again or search for a city.",
        };
        showBanner(reasons[err.code] || "Could not get your location.", true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function setUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    saveUnit(unit);
    updateUnitButtons();
    if (state.weather) {
      renderWeather();
    }
  }

  function updateUnitButtons() {
    const isC = state.unit === "C";
    dom.unitC.classList.toggle("active", isC);
    dom.unitF.classList.toggle("active", !isC);
    dom.unitC.setAttribute("aria-pressed", String(isC));
    dom.unitF.setAttribute("aria-pressed", String(!isC));
  }

  // Event Wiring
  function bindEvents() {
    dom.unitC.addEventListener("click", () => setUnit("C"));
    dom.unitF.addEventListener("click", () => setUnit("F"));
    dom.refreshBtn.addEventListener("click", () => fetchWeather(state.location));
    dom.locateBtn.addEventListener("click", locateUser);

    dom.citySearch.addEventListener("input", () => {
      const q = dom.citySearch.value.trim();
      dom.clearSearchBtn.classList.toggle("hidden", q.length === 0);
      clearTimeout(state.searchTimer);
      if (q.length < 2) {
        closeSearchDropdown();
        return;
      }
      state.searchTimer = setTimeout(() => searchCities(q), 250);
    });

    dom.citySearch.addEventListener("keydown", (e) => {
      if (dom.searchResults.classList.contains("hidden") || state.searchResults.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.activeResultIdx = (state.activeResultIdx + 1) % state.searchResults.length;
        renderSearchDropdown();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.activeResultIdx = (state.activeResultIdx - 1 + state.searchResults.length) % state.searchResults.length;
        renderSearchDropdown();
      } else if (e.key === "Enter" && state.activeResultIdx >= 0) {
        e.preventDefault();
        selectLocation(state.searchResults[state.activeResultIdx]);
        closeSearchDropdown();
        dom.citySearch.value = "";
        dom.clearSearchBtn.classList.add("hidden");
      } else if (e.key === "Escape") {
        closeSearchDropdown();
      }
    });

    dom.citySearch.addEventListener("blur", () => {
      setTimeout(closeSearchDropdown, 150);
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      dom.citySearch.value = "";
      dom.clearSearchBtn.classList.add("hidden");
      closeSearchDropdown();
      dom.citySearch.focus();
    });
  }

  // Boot
  updateUnitButtons();
  renderQuickCities();
  bindEvents();
  fetchWeather(state.location);
})();
