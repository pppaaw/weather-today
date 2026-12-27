(() => {
  "use strict";

  const STORAGE_KEYS = {
    location: "weather_today_location_v2",
    unit: "weather_today_unit_v1",
  };

  const QUICK_CITIES = [
    { name: "Tokyo", region: "Japan", countryCode: "JP", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
    { name: "Sapporo", region: "Hokkaido, Japan", countryCode: "JP", latitude: 43.0618, longitude: 141.3545, timezone: "Asia/Tokyo" },
    { name: "Osaka", region: "Japan", countryCode: "JP", latitude: 34.6937, longitude: 135.5023, timezone: "Asia/Tokyo" },
    { name: "London", region: "United Kingdom", countryCode: "GB", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
    { name: "New York", region: "United States", countryCode: "US", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
    { name: "Paris", region: "France", countryCode: "FR", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris" },
    { name: "Sydney", region: "Australia", countryCode: "AU", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
  ];

  // Official JMA forecast offices covering all 47 prefectures & Hokkaido/Okinawa regions
  const JMA_OFFICES = [
    { code: "011000", name: "Soya (Wakkanai)", lat: 45.4156, lon: 141.6731 },
    { code: "012000", name: "Kamikawa (Asahikawa)", lat: 43.7706, lon: 142.3649 },
    { code: "013000", name: "Abashiri / Kitami", lat: 44.0206, lon: 144.2734 },
    { code: "014100", name: "Kushiro / Nemuro / Tokachi", lat: 42.9849, lon: 144.3814 },
    { code: "015000", name: "Iburi / Hidaka (Muroran)", lat: 42.3152, lon: 140.9738 },
    { code: "016000", name: "Ishikari (Sapporo)", lat: 43.0618, lon: 141.3545 },
    { code: "017000", name: "Oshima (Hakodate)", lat: 41.7687, lon: 140.7288 },
    { code: "020000", name: "Aomori", lat: 40.8244, lon: 140.74 },
    { code: "030000", name: "Iwate (Morioka)", lat: 39.7036, lon: 141.1527 },
    { code: "040000", name: "Miyagi (Sendai)", lat: 38.2682, lon: 140.8694 },
    { code: "050000", name: "Akita", lat: 39.7186, lon: 140.1024 },
    { code: "060000", name: "Yamagata", lat: 38.2404, lon: 140.3633 },
    { code: "070000", name: "Fukushima", lat: 37.75, lon: 140.4678 },
    { code: "080000", name: "Ibaraki (Mito)", lat: 36.3418, lon: 140.4468 },
    { code: "090000", name: "Tochigi (Utsunomiya)", lat: 36.5658, lon: 139.8836 },
    { code: "100000", name: "Gunma (Maebashi)", lat: 36.3911, lon: 139.0608 },
    { code: "110000", name: "Saitama", lat: 35.8569, lon: 139.6489 },
    { code: "120000", name: "Chiba", lat: 35.605, lon: 140.1233 },
    { code: "130000", name: "Tokyo", lat: 35.6762, lon: 139.6503 },
    { code: "140000", name: "Kanagawa (Yokohama)", lat: 35.4437, lon: 139.638 },
    { code: "150000", name: "Niigata", lat: 37.9026, lon: 139.0232 },
    { code: "160000", name: "Toyama", lat: 36.6953, lon: 137.2113 },
    { code: "170000", name: "Ishikawa (Kanazawa)", lat: 36.5947, lon: 136.6256 },
    { code: "180000", name: "Fukui", lat: 36.0652, lon: 136.2216 },
    { code: "190000", name: "Yamanashi (Kofu)", lat: 35.6642, lon: 138.5684 },
    { code: "200000", name: "Nagano", lat: 36.6513, lon: 138.181 },
    { code: "210000", name: "Gifu", lat: 35.3912, lon: 136.7223 },
    { code: "220000", name: "Shizuoka", lat: 34.9769, lon: 138.3831 },
    { code: "230000", name: "Aichi (Nagoya)", lat: 35.1815, lon: 136.9066 },
    { code: "240000", name: "Mie (Tsu)", lat: 34.7303, lon: 136.5086 },
    { code: "250000", name: "Shiga (Otsu)", lat: 35.0045, lon: 135.8686 },
    { code: "260000", name: "Kyoto", lat: 35.0116, lon: 135.7681 },
    { code: "270000", name: "Osaka", lat: 34.6937, lon: 135.5023 },
    { code: "280000", name: "Hyogo (Kobe)", lat: 34.6901, lon: 135.1955 },
    { code: "290000", name: "Nara", lat: 34.6851, lon: 135.8048 },
    { code: "300000", name: "Wakayama", lat: 34.226, lon: 135.1675 },
    { code: "310000", name: "Tottori", lat: 35.5036, lon: 134.2383 },
    { code: "320000", name: "Shimane (Matsue)", lat: 35.4723, lon: 133.0505 },
    { code: "330000", name: "Okayama", lat: 34.6618, lon: 133.9344 },
    { code: "340000", name: "Hiroshima", lat: 34.3853, lon: 132.4553 },
    { code: "350000", name: "Yamaguchi", lat: 34.1859, lon: 131.4714 },
    { code: "360000", name: "Tokushima", lat: 34.0658, lon: 134.5593 },
    { code: "370000", name: "Kagawa (Takamatsu)", lat: 34.3401, lon: 134.0434 },
    { code: "380000", name: "Ehime (Matsuyama)", lat: 33.8416, lon: 132.7657 },
    { code: "390000", name: "Kochi", lat: 33.5597, lon: 133.5311 },
    { code: "400000", name: "Fukuoka", lat: 33.5902, lon: 130.4017 },
    { code: "410000", name: "Saga", lat: 33.2494, lon: 130.2988 },
    { code: "420000", name: "Nagasaki", lat: 32.7503, lon: 129.8777 },
    { code: "430000", name: "Kumamoto", lat: 32.7898, lon: 130.7417 },
    { code: "440000", name: "Oita", lat: 33.2382, lon: 131.6126 },
    { code: "450000", name: "Miyazaki", lat: 31.9111, lon: 131.4239 },
    { code: "460100", name: "Kagoshima", lat: 31.5966, lon: 130.5571 },
    { code: "471000", name: "Okinawa (Naha)", lat: 26.2124, lon: 127.6809 },
    { code: "472000", name: "Daitojima", lat: 25.8475, lon: 131.2361 },
    { code: "473000", name: "Miyakojima", lat: 24.8055, lon: 125.2811 },
    { code: "474000", name: "Yaeyama (Ishigaki)", lat: 24.3407, lon: 124.1556 },
  ];

  // JMA 16-point wind direction table (1..16 -> compass degrees)
  const JMA_WIND_DIR_DEG = [
    null, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180,
    202.5, 225, 247.5, 270, 292.5, 315, 337.5, 0,
  ];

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
    sourceBadge: document.getElementById("source-badge"),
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

  // Distance & Japan detection
  function haversineKm(lat1, lon1, lat2, lon2) {
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function findNearestJmaOffices(lat, lon) {
    return JMA_OFFICES.map((office) => ({
      ...office,
      distKm: haversineKm(lat, lon, office.lat, office.lon),
    })).sort((a, b) => a.distKm - b.distKm);
  }

  function isJapanLocation(loc) {
    if (loc.countryCode && loc.countryCode.toUpperCase() === "JP") return true;
    if (loc.region && /\bJapan\b|日本/i.test(loc.region)) return true;
    // Geographic fallback only if very close to a JMA office
    if (loc.latitude >= 24 && loc.latitude <= 46 && loc.longitude >= 122.5 && loc.longitude <= 146) {
      const nearest = findNearestJmaOffices(loc.latitude, loc.longitude)[0];
      return nearest && nearest.distKm < 160;
    }
    return false;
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
    if (deg == null || Number.isNaN(deg)) return "Calm";
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  }

  function uvCategory(uv) {
    if (uv == null || Number.isNaN(uv)) return "Unknown";
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
  }

  function humidityComfort(rh) {
    if (rh == null || Number.isNaN(rh)) return "";
    if (rh < 30) return "Dry air";
    if (rh <= 60) return "Comfortable";
    if (rh <= 75) return "Slightly humid";
    return "Muggy";
  }

  // Pure JS Apparent Temperature (Australian Bureau of Meteorology formula) fallback
  function calcFeelsLike(tempC, rh, windKmh) {
    if (tempC == null) return null;
    const h = rh ?? 50;
    const ws = (windKmh ?? 0) / 3.6;
    const e = (h / 100) * 6.105 * Math.exp((17.27 * tempC) / (237.7 + tempC));
    return tempC + 0.33 * e - 0.7 * ws - 4.0;
  }

  // MET Norway symbol_code -> unified condition meta
  function mapMetSymbol(symbolCode) {
    if (!symbolCode) {
      return { label: "Changing Skies", icon: "partly", themeDay: "cloudy", themeNight: "clear-night", isNight: false };
    }
    const isNight = symbolCode.includes("_night");
    const base = symbolCode.replace(/_(day|night|polartwilight)$/, "");

    if (base.includes("thunder")) {
      const label = base.includes("snow")
        ? "Thundersnow"
        : base.includes("heavy")
        ? "Heavy Thunderstorm"
        : "Thunderstorm";
      return { label, icon: "storm", themeDay: "storm", themeNight: "storm", isNight };
    }
    if (base.includes("snow")) {
      const label = base.includes("heavy")
        ? "Heavy Snow"
        : base.includes("light")
        ? "Light Snow"
        : base.includes("showers")
        ? "Snow Showers"
        : "Snow";
      return { label, icon: "snow", themeDay: "snow", themeNight: "snow", isNight };
    }
    if (base.includes("sleet")) {
      return { label: "Sleet", icon: "snow", themeDay: "snow", themeNight: "snow", isNight };
    }
    if (base.includes("heavyrain")) {
      return { label: base.includes("showers") ? "Heavy Rain Showers" : "Heavy Rain", icon: "rain-heavy", themeDay: "rain", themeNight: "rain", isNight };
    }
    if (base.includes("lightrain")) {
      return { label: base.includes("showers") ? "Light Rain Showers" : "Light Rain", icon: "rain", themeDay: "rain", themeNight: "rain", isNight };
    }
    if (base.includes("rain")) {
      return { label: base.includes("showers") ? "Rain Showers" : "Rain", icon: "rain", themeDay: "rain", themeNight: "rain", isNight };
    }
    if (base === "fog") {
      return { label: "Foggy", icon: "fog", themeDay: "fog", themeNight: "fog", isNight };
    }
    if (base === "cloudy") {
      return { label: "Overcast", icon: "cloudy", themeDay: "cloudy", themeNight: "cloudy", isNight };
    }
    if (base === "partlycloudy") {
      return { label: "Partly Cloudy", icon: "partly", themeDay: "clear-day", themeNight: "clear-night", isNight };
    }
    if (base === "fair") {
      return { label: "Mainly Clear", icon: "partly", themeDay: "clear-day", themeNight: "clear-night", isNight };
    }
    if (base === "clearsky") {
      return { label: "Clear Sky", icon: "clear", themeDay: "clear-day", themeNight: "clear-night", isNight };
    }
    return { label: "Changing Skies", icon: "partly", themeDay: "cloudy", themeNight: "clear-night", isNight };
  }

  // JMA 3-digit weather code -> unified condition meta
  function mapJmaWeatherCode(codeStr) {
    const code = Number(codeStr);
    if (!code) {
      return { label: "Changing Skies", icon: "partly", themeDay: "cloudy", themeNight: "clear-night" };
    }
    if (code === 100 || code === 123 || code === 124 || code === 130 || code === 131) {
      return { label: code === 130 || code === 131 ? "Clear & Misty" : "Clear Sky", icon: "clear", themeDay: "clear-day", themeNight: "clear-night" };
    }
    if ([101, 110, 111, 132].includes(code)) {
      return { label: "Partly Cloudy", icon: "partly", themeDay: "clear-day", themeNight: "clear-night" };
    }
    if ([102, 103, 106, 107, 108, 112, 113, 114, 118, 119, 120, 121, 122, 125, 126, 127, 128, 140].includes(code)) {
      return { label: "Clear with Showers", icon: "rain", themeDay: "rain", themeNight: "rain" };
    }
    if ([104, 105, 115, 116, 117, 160, 170, 181].includes(code)) {
      return { label: "Clear with Snow", icon: "snow", themeDay: "snow", themeNight: "snow" };
    }
    if (code === 200) {
      return { label: "Cloudy", icon: "cloudy", themeDay: "cloudy", themeNight: "cloudy" };
    }
    if ([201, 210, 211, 231].includes(code)) {
      return { label: "Mostly Cloudy", icon: "partly", themeDay: "cloudy", themeNight: "cloudy" };
    }
    if (code === 209) {
      return { label: "Foggy", icon: "fog", themeDay: "fog", themeNight: "fog" };
    }
    if ([204, 205, 215, 216, 217, 228, 229, 230, 260, 270, 281].includes(code)) {
      return { label: "Cloudy with Snow", icon: "snow", themeDay: "snow", themeNight: "snow" };
    }
    if (code >= 202 && code < 300) {
      return { label: "Cloudy with Rain", icon: "rain", themeDay: "rain", themeNight: "rain" };
    }
    if ([306, 308, 328, 329].includes(code)) {
      return { label: "Heavy Rain", icon: "rain-heavy", themeDay: "rain", themeNight: "rain" };
    }
    if (code === 350) {
      return { label: "Thunderstorm", icon: "storm", themeDay: "storm", themeNight: "storm" };
    }
    if ([303, 304, 309, 314, 315, 340, 361, 371].includes(code)) {
      return { label: "Rain & Snow", icon: "snow", themeDay: "snow", themeNight: "snow" };
    }
    if (code >= 300 && code < 400) {
      return { label: "Rain", icon: "rain", themeDay: "rain", themeNight: "rain" };
    }
    if (code === 450) {
      return { label: "Snow & Thunder", icon: "storm", themeDay: "storm", themeNight: "storm" };
    }
    if ([405, 406, 407, 425, 426, 427].includes(code)) {
      return { label: "Heavy Snow", icon: "snow", themeDay: "snow", themeNight: "snow" };
    }
    if (code >= 400 && code < 500) {
      return { label: "Snow", icon: "snow", themeDay: "snow", themeNight: "snow" };
    }
    return { label: "Changing Skies", icon: "partly", themeDay: "cloudy", themeNight: "clear-night" };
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

  // Timezone helpers (supports IANA timezone or fixed UTC offset in minutes)
  function getOffsetMinutesForDate(date, tzInfo) {
    if (tzInfo.iana) {
      try {
        const parts = new Intl.DateTimeFormat("en-US", {
          timeZone: tzInfo.iana,
          timeZoneName: "shortOffset",
        }).formatToParts(date);
        const tzPart = parts.find((p) => p.type === "timeZoneName")?.value || "";
        const m = tzPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
        if (m) {
          const sign = m[1] === "-" ? -1 : 1;
          return sign * (Number(m[2]) * 60 + Number(m[3] || 0));
        }
        if (tzPart === "GMT" || tzPart === "UTC") return 0;
      } catch {
        // fall through to solar offset
      }
    }
    return tzInfo.offsetMinutes ?? 0;
  }

  function toLocalParts(date, tzInfo) {
    const offsetMin = getOffsetMinutesForDate(date, tzInfo);
    const shifted = new Date(date.getTime() + offsetMin * 60000);
    const year = shifted.getUTCFullYear();
    const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
    const day = String(shifted.getUTCDate()).padStart(2, "0");
    const hour = shifted.getUTCHours();
    const minute = shifted.getUTCMinutes();
    return {
      dateKey: `${year}-${month}-${day}`,
      hour,
      minute,
      hm: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
      minutesOfDay: hour * 60 + minute,
      offsetMin,
    };
  }

  function formatTzLabel(tzInfo, date) {
    if (tzInfo.iana) {
      try {
        const parts = new Intl.DateTimeFormat("en-US", {
          timeZone: tzInfo.iana,
          timeZoneName: "short",
        }).formatToParts(date);
        const shortName = parts.find((p) => p.type === "timeZoneName")?.value;
        if (shortName) return shortName;
      } catch {
        // fallback below
      }
    }
    const mins = getOffsetMinutesForDate(date, tzInfo);
    const sign = mins >= 0 ? "+" : "-";
    const abs = Math.abs(mins);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return m ? `UTC${sign}${h}:${String(m).padStart(2, "0")}` : `UTC${sign}${h}`;
  }

  // Astronomical NOAA Sunrise/Sunset calculation (pure JS, ~1 min accuracy)
  function computeSunriseSunset(lat, lon, dateKey, offsetMin) {
    const [y, m, d] = dateKey.split("-").map(Number);
    const startOfYear = Date.UTC(y, 0, 1);
    const dayOfYear = Math.floor((Date.UTC(y, m - 1, d) - startOfYear) / 86400000) + 1;
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;

    const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
    const eqTime =
      229.18 *
      (0.000075 +
        0.001868 * Math.cos(gamma) -
        0.032077 * Math.sin(gamma) -
        0.014615 * Math.cos(2 * gamma) -
        0.040849 * Math.sin(2 * gamma));
    const decl =
      0.006918 -
      0.399912 * Math.cos(gamma) +
      0.070257 * Math.sin(gamma) -
      0.006758 * Math.cos(2 * gamma) +
      0.000907 * Math.sin(2 * gamma) -
      0.002697 * Math.cos(3 * gamma) +
      0.00148 * Math.sin(3 * gamma);

    const zenith = 90.833 * rad;
    const cosHa =
      Math.cos(zenith) / (Math.cos(lat * rad) * Math.cos(decl)) -
      Math.tan(lat * rad) * Math.tan(decl);

    if (cosHa > 1) return { sunriseMins: null, sunsetMins: null, polar: "night" };
    if (cosHa < -1) return { sunriseMins: null, sunsetMins: null, polar: "day" };

    const haDeg = Math.acos(cosHa) * deg;
    const solarNoonUtc = 720 - 4 * lon - eqTime;
    const sunriseMins = Math.round(((solarNoonUtc - 4 * haDeg + offsetMin) % 1440 + 1440) % 1440);
    const sunsetMins = Math.round(((solarNoonUtc + 4 * haDeg + offsetMin) % 1440 + 1440) % 1440);
    return { sunriseMins, sunsetMins, polar: null };
  }

  function minsToHM(totalMins) {
    if (totalMins == null) return "--:--";
    const h = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function computeDaylightProgress(nowMins, sun) {
    if (sun.polar === "day") return { pct: 100, label: "24h polar daylight" };
    if (sun.polar === "night") return { pct: 0, label: "Polar night" };
    if (sun.sunriseMins == null || sun.sunsetMins == null) {
      return { pct: 0, label: "Daylight unavailable" };
    }
    const span = Math.max(1, sun.sunsetMins - sun.sunriseMins);
    const hours = Math.floor(span / 60);
    const mins = span % 60;
    if (nowMins < sun.sunriseMins) return { pct: 0, label: `Before sunrise · ${hours}h ${mins}m day` };
    if (nowMins > sun.sunsetMins) return { pct: 100, label: `After sunset · ${hours}h ${mins}m day` };
    const pct = Math.round(((nowMins - sun.sunriseMins) / span) * 100);
    return { pct, label: `${hours}h ${mins}m of daylight` };
  }

  function formatHourLabel(hour, isNow) {
    if (isNow) return "Now";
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

  // Estimate rain chance from MET Norway precipitation_amount when PoP is not provided
  function precipToChance(mm, explicitProb) {
    if (explicitProb != null && !Number.isNaN(explicitProb)) return Math.round(explicitProb);
    if (mm == null || mm <= 0) return 0;
    if (mm < 0.2) return 25;
    if (mm < 0.8) return 45;
    if (mm < 2.5) return 70;
    return 90;
  }

  // Resolve timezone for non-Japan locations
  async function resolveTimezone(loc) {
    if (isJapanLocation(loc)) {
      return { iana: "Asia/Tokyo", offsetMinutes: 540 };
    }
    if (loc.timezone) {
      return { iana: loc.timezone, offsetMinutes: Math.round(loc.longitude / 15) * 60 };
    }
    // Try quick lookup via timeapi or solar longitude fallback
    const approxOffset = Math.round(loc.longitude / 15) * 60;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://timeapi.io/api/timezone/coordinate?latitude=${loc.latitude}&longitude=${loc.longitude}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data.timeZone) {
          loc.timezone = data.timeZone;
          return { iana: data.timeZone, offsetMinutes: approxOffset };
        }
      }
    } catch {
      // Fallback cleanly to longitude offset
    }
    return { iana: null, offsetMinutes: approxOffset };
  }

  // Fetch MET Norway Locationforecast 2.0 (complete)
  async function fetchMetNorway(lat, lon) {
    const url = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`MET Norway responded with ${res.status}`);
    }
    return res.json();
  }

  // Fetch JMA Forecast + JMA AMeDAS Live Observation for Japan
  async function fetchJmaData(lat, lon) {
    const candidates = findNearestJmaOffices(lat, lon).slice(0, 3);
    let forecast = null;
    let chosenOffice = null;

    for (const office of candidates) {
      try {
        const res = await fetch(`https://www.jma.go.jp/bosai/forecast/data/forecast/${office.code}.json`);
        if (res.ok) {
          forecast = await res.json();
          chosenOffice = office;
          break;
        }
      } catch {
        // Try next nearest office
      }
    }

    if (!forecast || !Array.isArray(forecast) || forecast.length < 2) {
      throw new Error("JMA forecast unavailable for this area");
    }

    // Fetch live AMeDAS observation from the office's primary station (listed in forecast[0].timeSeries[2])
    let amedas = null;
    let amedasTimeIso = null;
    let stationName = chosenOffice.name;
    try {
      const tempAreas = forecast[0]?.timeSeries?.[2]?.areas || [];
      const stationId = tempAreas[0]?.area?.code;
      if (tempAreas[0]?.area?.name) {
        stationName = tempAreas[0].area.name;
      }
      if (stationId) {
        const latestRes = await fetch("https://www.jma.go.jp/bosai/amedas/data/latest_time.txt");
        if (latestRes.ok) {
          const latestStr = (await latestRes.text()).trim();
          amedasTimeIso = latestStr;
          // latestStr looks like "2026-12-27T17:30:00+09:00"
          const m = latestStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
          if (m) {
            const ymd = `${m[1]}${m[2]}${m[3]}`;
            const block = String(Math.floor(Number(m[4]) / 3) * 3).padStart(2, "0");
            const ptRes = await fetch(`https://www.jma.go.jp/bosai/amedas/data/point/${stationId}/${ymd}_${block}.json`);
            if (ptRes.ok) {
              const ptData = await ptRes.json();
              const keys = Object.keys(ptData).sort();
              // Find latest key with valid temp
              for (let i = keys.length - 1; i >= 0; i--) {
                const entry = ptData[keys[i]];
                if (entry && Array.isArray(entry.temp) && entry.temp[0] != null) {
                  amedas = entry;
                  break;
                }
              }
            }
          }
        }
      }
    } catch {
      // Graceful fallback if AMeDAS station fetch fails
    }

    return { forecast, amedas, amedasTimeIso, office: chosenOffice, stationName };
  }

  // Normalize MET Norway response into our unified app weather model
  function buildFromMetNorway(metJson, loc, tzInfo) {
    const series = metJson?.properties?.timeseries || [];
    if (!series.length) throw new Error("Empty MET Norway forecast");

    const now = new Date();
    // Pick the entry closest to current time
    let curIdx = 0;
    let minDiff = Infinity;
    series.forEach((entry, idx) => {
      const diff = Math.abs(new Date(entry.time).getTime() - now.getTime());
      if (diff < minDiff) {
        minDiff = diff;
        curIdx = idx;
      }
    });

    const curEntry = series[curIdx];
    const inst = curEntry.data.instant.details;
    const next1 = curEntry.data.next_1_hours;
    const next6 = curEntry.data.next_6_hours;
    const next12 = curEntry.data.next_12_hours;

    const symbolCode = next1?.summary?.symbol_code || next6?.summary?.symbol_code || next12?.summary?.symbol_code || "partlycloudy_day";
    const meta = mapMetSymbol(symbolCode);

    const localNow = toLocalParts(now, tzInfo);
    const sun = computeSunriseSunset(loc.latitude, loc.longitude, localNow.dateKey, localNow.offsetMin);
    const isDay =
      sun.polar === "day"
        ? true
        : sun.polar === "night"
        ? false
        : sun.sunriseMins != null && sun.sunsetMins != null
        ? localNow.minutesOfDay >= sun.sunriseMins && localNow.minutesOfDay <= sun.sunsetMins
        : !meta.isNight;

    const windKmh = inst.wind_speed != null ? inst.wind_speed * 3.6 : null;
    const feelsLike =
      inst.apparent_air_temperature != null
        ? inst.apparent_air_temperature
        : calcFeelsLike(inst.air_temperature, inst.relative_humidity, windKmh);

    // Build next 24 hours
    const hourly = [];
    for (let i = curIdx; i < series.length && hourly.length < 24; i++) {
      const e = series[i];
      const dt = new Date(e.time);
      const lp = toLocalParts(dt, tzInfo);
      const eInst = e.data.instant.details;
      const eNext1 = e.data.next_1_hours;
      const eNext6 = e.data.next_6_hours;
      const sym = eNext1?.summary?.symbol_code || eNext6?.summary?.symbol_code || symbolCode;
      const hMeta = mapMetSymbol(sym);
      const precipMm = eNext1?.details?.precipitation_amount ?? (eNext6?.details?.precipitation_amount != null ? eNext6.details.precipitation_amount / 6 : 0);
      const explicitProb = eNext1?.details?.probability_of_precipitation ?? eNext6?.details?.probability_of_precipitation ?? null;
      const hIsDay = !sym.includes("_night");

      hourly.push({
        dateKey: lp.dateKey,
        hour: lp.hour,
        tempC: eInst.air_temperature,
        icon: hMeta.icon,
        label: hMeta.label,
        isDay: hIsDay,
        precipMm,
        rainProb: precipToChance(precipMm, explicitProb),
        uv: eInst.ultraviolet_index_clear_sky ?? 0,
      });
    }

    // Aggregate daily buckets (7 days)
    const buckets = new Map();
    series.forEach((e) => {
      const dt = new Date(e.time);
      const lp = toLocalParts(dt, tzInfo);
      if (!buckets.has(lp.dateKey)) {
        buckets.set(lp.dateKey, {
          dateKey: lp.dateKey,
          temps: [],
          uvs: [],
          precipSum: 0,
          maxRainProb: 0,
          middaySym: null,
          anySym: null,
        });
      }
      const b = buckets.get(lp.dateKey);
      const eInst = e.data.instant.details;
      if (eInst.air_temperature != null) b.temps.push(eInst.air_temperature);
      if (eInst.ultraviolet_index_clear_sky != null) b.uvs.push(eInst.ultraviolet_index_clear_sky);

      const n1 = e.data.next_1_hours;
      const n6 = e.data.next_6_hours;
      if (n6?.details?.air_temperature_max != null) b.temps.push(n6.details.air_temperature_max);
      if (n6?.details?.air_temperature_min != null) b.temps.push(n6.details.air_temperature_min);

      if (n1?.details?.precipitation_amount != null) {
        b.precipSum += n1.details.precipitation_amount;
        b.maxRainProb = Math.max(b.maxRainProb, precipToChance(n1.details.precipitation_amount, n1.details.probability_of_precipitation));
      } else if (n6?.details?.precipitation_amount != null) {
        b.precipSum += n6.details.precipitation_amount;
        b.maxRainProb = Math.max(b.maxRainProb, precipToChance(n6.details.precipitation_amount / 6, n6.details.probability_of_precipitation));
      }

      const sym = n1?.summary?.symbol_code || n6?.summary?.symbol_code || e.data.next_12_hours?.summary?.symbol_code;
      if (sym) {
        if (!b.anySym) b.anySym = sym;
        if (lp.hour >= 10 && lp.hour <= 15 && !b.middaySym) {
          b.middaySym = sym;
        }
      }
    });

    const daily = Array.from(buckets.values())
      .filter((b) => b.dateKey >= localNow.dateKey && b.temps.length > 0)
      .slice(0, 7)
      .map((b) => {
        const dMeta = mapMetSymbol(b.middaySym || b.anySym);
        return {
          dateKey: b.dateKey,
          lowC: Math.min(...b.temps),
          highC: Math.max(...b.temps),
          icon: dMeta.icon,
          label: dMeta.label,
          rainProb: b.maxRainProb,
          precipSum: b.precipSum,
          uvMax: b.uvs.length ? Math.max(...b.uvs) : 0,
        };
      });

    const todayBucket = daily[0] || {
      lowC: inst.air_temperature,
      highC: inst.air_temperature,
      rainProb: 0,
      precipSum: 0,
      uvMax: inst.ultraviolet_index_clear_sky ?? 0,
    };

    return {
      sourceType: "met",
      sourceLabel: "MET Norway (Yr.no)",
      updatedNote: `Timezone: ${formatTzLabel(tzInfo, now)}`,
      localTimeHM: localNow.hm,
      todayDateKey: localNow.dateKey,
      isDay,
      theme: isDay ? meta.themeDay : meta.themeNight,
      current: {
        tempC: inst.air_temperature,
        feelsLikeC: feelsLike,
        conditionLabel: meta.label,
        icon: meta.icon,
        humidity: inst.relative_humidity,
        windKmh,
        windDirDeg: inst.wind_from_direction,
        pressureHpa: inst.air_pressure_at_sea_level,
        uvMax: todayBucket.uvMax,
        rainProb: todayBucket.rainProb,
        precipSum: todayBucket.precipSum,
        todayHighC: todayBucket.highC,
        todayLowC: todayBucket.lowC,
      },
      sun,
      nowMinsOfDay: localNow.minutesOfDay,
      hourly,
      daily,
    };
  }

  // Merge JMA Official Forecast + JMA AMeDAS live observations with MET Norway hourly/UV backbone
  function mergeJmaWithMet(jmaData, metModel) {
    const { forecast, amedas, amedasTimeIso, office, stationName } = jmaData;
    const shortTerm = forecast[0];
    const weekly = forecast[1];

    const merged = {
      ...metModel,
      sourceType: "jma",
      sourceLabel: "JMA (日本気象庁) · MET Norway",
      current: { ...metModel.current },
      daily: metModel.daily.map((d) => ({ ...d })),
    };

    // 1. Live AMeDAS observation overrides current conditions with official measured sensor data
    if (amedas) {
      if (Array.isArray(amedas.temp) && amedas.temp[0] != null) {
        merged.current.tempC = amedas.temp[0];
      }
      if (Array.isArray(amedas.humidity) && amedas.humidity[0] != null) {
        merged.current.humidity = amedas.humidity[0];
      }
      if (Array.isArray(amedas.wind) && amedas.wind[0] != null) {
        merged.current.windKmh = amedas.wind[0] * 3.6;
      }
      if (Array.isArray(amedas.windDirection) && amedas.windDirection[0] != null) {
        const deg = JMA_WIND_DIR_DEG[amedas.windDirection[0]];
        if (deg != null) merged.current.windDirDeg = deg;
      }
      if (Array.isArray(amedas.normalPressure) && amedas.normalPressure[0] != null) {
        merged.current.pressureHpa = amedas.normalPressure[0];
      } else if (Array.isArray(amedas.pressure) && amedas.pressure[0] != null) {
        merged.current.pressureHpa = amedas.pressure[0];
      }
      if (Array.isArray(amedas.precipitation24h) && amedas.precipitation24h[0] != null) {
        merged.current.precipSum = Math.max(merged.current.precipSum || 0, amedas.precipitation24h[0]);
      }
      if (Array.isArray(amedas.maxTemp) && amedas.maxTemp[0] != null) {
        merged.current.todayHighC = Math.max(merged.current.todayHighC, amedas.maxTemp[0]);
      }
      if (Array.isArray(amedas.minTemp) && amedas.minTemp[0] != null) {
        merged.current.todayLowC = Math.min(merged.current.todayLowC, amedas.minTemp[0]);
      }
      merged.current.feelsLikeC = calcFeelsLike(
        merged.current.tempC,
        merged.current.humidity,
        merged.current.windKmh
      );

      if (amedasTimeIso) {
        const m = amedasTimeIso.match(/T(\d{2}:\d{2})/);
        if (m) {
          merged.updatedNote = `AMeDAS ${stationName} · ${m[1]} JST`;
        }
      }
    } else {
      merged.updatedNote = `JMA ${office.name} · JST`;
    }

    // 2. JMA Short-term forecast (today's condition & official PoP)
    const tsWeather = shortTerm?.timeSeries?.[0];
    const todayCode = tsWeather?.areas?.[0]?.weatherCodes?.[0];
    if (todayCode) {
      const jmaMeta = mapJmaWeatherCode(todayCode);
      merged.current.conditionLabel = jmaMeta.label;
      merged.current.icon = jmaMeta.icon;
      merged.theme = merged.isDay ? jmaMeta.themeDay : jmaMeta.themeNight;
    }

    const tsPop = shortTerm?.timeSeries?.[1];
    const popTimes = tsPop?.timeDefines || [];
    const pops = tsPop?.areas?.[0]?.pops || [];
    const todayPops = [];
    popTimes.forEach((t, idx) => {
      if (t.startsWith(merged.todayDateKey) && pops[idx] !== "" && pops[idx] != null) {
        todayPops.push(Number(pops[idx]));
      }
    });
    if (todayPops.length > 0) {
      merged.current.rainProb = Math.max(...todayPops);
    }

    // 3. JMA 7-Day Weekly Forecast (weather codes, PoP, daily min/max temps)
    const wWeather = weekly?.timeSeries?.[0];
    const wTemps = weekly?.timeSeries?.[1];
    if (wWeather?.timeDefines && wWeather.areas?.[0]) {
      const wDates = wWeather.timeDefines.map((t) => t.slice(0, 10));
      const wCodes = wWeather.areas[0].weatherCodes || [];
      const wPops = wWeather.areas[0].pops || [];
      const wMin = wTemps?.areas?.[0]?.tempsMin || [];
      const wMax = wTemps?.areas?.[0]?.tempsMax || [];

      const byDate = new Map(merged.daily.map((d) => [d.dateKey, d]));

      const jmaDaily = [];
      wDates.forEach((dateKey, i) => {
        const existing = byDate.get(dateKey);
        const wMeta = wCodes[i] ? mapJmaWeatherCode(wCodes[i]) : null;
        const parsedMin = wMin[i] !== "" && wMin[i] != null ? Number(wMin[i]) : null;
        const parsedMax = wMax[i] !== "" && wMax[i] != null ? Number(wMax[i]) : null;
        const parsedPop = wPops[i] !== "" && wPops[i] != null ? Number(wPops[i]) : null;

        let lowC = parsedMin ?? existing?.lowC ?? merged.current.todayLowC;
        let highC = parsedMax ?? existing?.highC ?? merged.current.todayHighC;
        if (dateKey === merged.todayDateKey) {
          lowC = merged.current.todayLowC;
          highC = merged.current.todayHighC;
        }
        if (highC < lowC) {
          const tmp = highC;
          highC = lowC;
          lowC = tmp;
        }

        jmaDaily.push({
          dateKey,
          lowC,
          highC,
          icon: wMeta ? wMeta.icon : existing?.icon || "partly",
          label: wMeta ? wMeta.label : existing?.label || "Changing Skies",
          rainProb:
            dateKey === merged.todayDateKey
              ? merged.current.rainProb
              : parsedPop ?? existing?.rainProb ?? 0,
          precipSum: existing?.precipSum ?? 0,
          uvMax: existing?.uvMax ?? 0,
        });
      });

      if (jmaDaily.length >= 5) {
        merged.daily = jmaDaily.slice(0, 7);
      }
    }

    // Ensure hourly[0] matches the live AMeDAS temperature smoothly
    if (merged.hourly.length > 0 && merged.current.tempC != null) {
      merged.hourly[0] = {
        ...merged.hourly[0],
        tempC: merged.current.tempC,
        icon: merged.current.icon,
      };
    }

    return merged;
  }

  // Plain-English Summary & Recommendations
  function buildDailySummary(model, loc) {
    const cur = model.current;
    const rainProb = cur.rainProb ?? 0;
    const uvMax = cur.uvMax ?? 0;
    const wind = cur.windKmh ?? 0;

    let tempFeel;
    if (cur.tempC <= 2) tempFeel = "Freezing";
    else if (cur.tempC <= 10) tempFeel = "Chilly";
    else if (cur.tempC <= 18) tempFeel = "Cool and crisp";
    else if (cur.tempC <= 25) tempFeel = "Pleasant and mild";
    else if (cur.tempC <= 31) tempFeel = "Warm";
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

    const summary = `${tempFeel} in ${loc.name} right now with ${cur.conditionLabel.toLowerCase()}. Today's temperature ranges from ${formatTemp(cur.todayLowC)} to ${formatTemp(cur.todayHighC)}. ${rainNote}${windNote}`;

    const chips = [];
    const apparent = cur.feelsLikeC ?? cur.tempC;
    if (apparent <= 8) chips.push("🧥 Heavy coat weather");
    else if (apparent <= 16) chips.push("🧣 Light jacket recommended");
    else if (apparent >= 28) chips.push("💧 Stay hydrated");
    else chips.push("👕 Comfortable layers");

    if (rainProb >= 40) chips.push("☔ Bring an umbrella");
    if (uvMax >= 6) chips.push("🕶 High UV — use sunscreen");
    else if (uvMax >= 3) chips.push("☀ Moderate UV midday");
    if (wind >= 25) chips.push("💨 Windy outside");
    if (cur.icon === "snow") chips.push("❄ Snowy conditions");

    return { summary, chips };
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
    const model = state.weather;
    const loc = state.location;
    if (!model || !loc) return;

    const cur = model.current;

    document.body.dataset.theme = model.theme;

    // Header date
    const [y, m, d] = model.todayDateKey.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dom.todayDate.textContent = dt.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });

    dom.cityHeading.textContent = loc.name;
    dom.locationSubtitle.textContent = loc.region
      ? `${loc.region} · ${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`
      : `${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`;

    dom.localTime.textContent = `${model.localTimeHM} local`;
    dom.updatedAt.textContent = model.updatedNote;
    dom.sourceBadge.textContent = model.sourceLabel;
    dom.sourceBadge.className = `source-badge${model.sourceType === "jma" ? " is-jma" : ""}`;

    // Hero
    dom.currentIcon.innerHTML = weatherIconSvg(cur.icon, model.isDay);
    dom.currentTemp.textContent = formatTemp(cur.tempC);
    dom.conditionLabel.textContent = cur.conditionLabel;
    dom.feelsLike.textContent = formatTemp(cur.feelsLikeC);
    dom.todayHigh.textContent = formatTemp(cur.todayHighC);
    dom.todayLow.textContent = formatTemp(cur.todayLowC);

    // Summary & Advice
    const { summary, chips } = buildDailySummary(model, loc);
    dom.dailySummary.textContent = summary;
    dom.adviceChips.innerHTML = "";
    chips.forEach((chipText) => {
      const span = document.createElement("span");
      span.className = "advice-chip";
      span.textContent = chipText;
      dom.adviceChips.appendChild(span);
    });

    // Metrics
    dom.metricPrecip.textContent = `${Math.round(cur.rainProb ?? 0)}%`;
    dom.metricPrecipSub.textContent =
      cur.precipSum > 0.05 ? `${cur.precipSum.toFixed(1)} mm expected` : "Dry conditions";

    dom.metricHumidity.textContent = cur.humidity != null ? `${Math.round(cur.humidity)}%` : "--";
    dom.metricHumiditySub.textContent = humidityComfort(cur.humidity) || "Relative humidity";

    dom.metricWind.textContent = formatSpeed(cur.windKmh);
    dom.metricWindSub.textContent =
      cur.windDirDeg != null
        ? `From ${windCompass(cur.windDirDeg)} (${Math.round(cur.windDirDeg)}°)`
        : "Calm breeze";

    const uvVal = cur.uvMax ?? 0;
    dom.metricUv.textContent = uvVal.toFixed(1);
    dom.metricUvSub.textContent = `${uvCategory(uvVal)} peak today`;

    dom.metricPressure.textContent = cur.pressureHpa != null ? `${Math.round(cur.pressureHpa)} hPa` : "--";
    dom.metricPressureSub.textContent =
      cur.pressureHpa == null
        ? "Sea-level hPa"
        : cur.pressureHpa >= 1015
        ? "High pressure"
        : cur.pressureHpa <= 1005
        ? "Low pressure"
        : "Steady pressure";

    dom.metricSunrise.textContent = minsToHM(model.sun.sunriseMins);
    dom.metricSunset.textContent = minsToHM(model.sun.sunsetMins);
    const daylight = computeDaylightProgress(model.nowMinsOfDay, model.sun);
    dom.daylightProgress.style.width = `${daylight.pct}%`;
    dom.metricDaylightSub.textContent = daylight.label;

    // Hourly
    renderHourlySparkline(model.hourly);
    dom.hourlyList.innerHTML = "";
    model.hourly.forEach((h, idx) => {
      const item = document.createElement("div");
      item.className = `hour-item${idx === 0 ? " is-now" : ""}`;
      item.innerHTML = `
        <span class="hour-time">${formatHourLabel(h.hour, idx === 0)}</span>
        <span class="hour-icon">${weatherIconSvg(h.icon, h.isDay)}</span>
        <span class="hour-temp">${formatTemp(h.tempC)}</span>
        <span class="hour-rain">${h.rainProb >= 15 ? `💧 ${h.rainProb}%` : ""}</span>
      `;
      dom.hourlyList.appendChild(item);
    });

    // 7-Day Outlook
    const weekMin = Math.min(...model.daily.map((x) => x.lowC));
    const weekMax = Math.max(...model.daily.map((x) => x.highC));
    const weekSpan = Math.max(1, weekMax - weekMin);

    dom.weeklyList.innerHTML = "";
    model.daily.forEach((day, i) => {
      const leftPct = ((day.lowC - weekMin) / weekSpan) * 100;
      const widthPct = Math.max(8, ((day.highC - day.lowC) / weekSpan) * 100);

      const li = document.createElement("li");
      li.className = `day-row${i === 0 ? " is-today" : ""}`;
      li.innerHTML = `
        <span class="day-name">${formatDayName(day.dateKey, i)}</span>
        <span class="day-icon">${weatherIconSvg(day.icon, true)}</span>
        <span class="day-desc">${day.label}</span>
        <div class="day-bar-wrap">
          <span class="day-low">${formatTemp(day.lowC)}</span>
          <div class="temp-bar-track" aria-hidden="true">
            <div class="temp-bar-fill" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%"></div>
          </div>
          <span class="day-high">${formatTemp(day.highC)}</span>
        </div>
        <span class="day-rain">${day.rainProb >= 15 ? `💧 ${Math.round(day.rainProb)}%` : "Dry"}</span>
      `;
      dom.weeklyList.appendChild(li);
    });

    document.title = `${formatTemp(cur.tempC)} ${loc.name} · Weather Today`;
    renderQuickCities();
  }

  // Unified Weather Fetcher: JMA (Japan) + MET Norway (Global)
  async function fetchWeather(loc) {
    dom.mainContent.classList.add("loading");
    dom.refreshBtn.classList.add("spinning");
    hideBanner();

    try {
      const isJapan = isJapanLocation(loc);
      const [tzInfo, metJson, jmaData] = await Promise.all([
        resolveTimezone(loc),
        fetchMetNorway(loc.latitude, loc.longitude),
        isJapan ? fetchJmaData(loc.latitude, loc.longitude).catch(() => null) : Promise.resolve(null),
      ]);

      let model = buildFromMetNorway(metJson, loc, tzInfo);
      if (isJapan && jmaData) {
        model = mergeJmaWithMet(jmaData, model);
      }

      state.weather = model;
      renderWeather();
    } catch (err) {
      showBanner(`Unable to load live weather for ${loc.name}: ${err.message}`, true, true);
    } finally {
      dom.mainContent.classList.remove("loading");
      dom.refreshBtn.classList.remove("spinning");
    }
  }

  // City Search via OpenStreetMap Nominatim (free, no key)
  async function searchCities(query) {
    if (state.searchAbort) {
      state.searchAbort.abort();
    }
    state.searchAbort = new AbortController();

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=jsonv2&addressdetails=1&limit=6&accept-language=en`;
    try {
      const res = await fetch(url, {
        signal: state.searchAbort.signal,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();

      const seen = new Set();
      state.searchResults = (data || [])
        .map((r) => {
          const addr = r.address || {};
          const name =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.state ||
            r.name ||
            r.display_name.split(",")[0];
          const admin = addr.state && addr.state !== name ? addr.state : addr.province || "";
          const country = addr.country || "";
          const region = [admin, country].filter(Boolean).join(", ");
          return {
            name,
            region,
            countryCode: (addr.country_code || "").toUpperCase(),
            latitude: Number(r.lat),
            longitude: Number(r.lon),
          };
        })
        .filter((item) => {
          const key = `${item.name}|${item.region}`;
          if (seen.has(key) || Number.isNaN(item.latitude)) return false;
          seen.add(key);
          return true;
        });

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
      return {
        name,
        region,
        countryCode: (data.countryCode || "").toUpperCase(),
        latitude: lat,
        longitude: lon,
      };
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
      state.searchTimer = setTimeout(() => searchCities(q), 320);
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
