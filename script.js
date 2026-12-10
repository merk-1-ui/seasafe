
const $ = id => document.getElementById(id);

let currentLocation = {
    name: "Ipil, Zamboanga Sibugay, Philippines",
    latitude: 7.78,
    longitude: 122.59
};

let latestWeather = null;
let latestMarine = null;
let useFahrenheit = false;
let requestController = null;

const weatherCodes = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Showers",
  82: "Heavy showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with hail"
};

const weatherIcon = code =>
  [0,1].includes(code) ? "☀️" :
  [2,3].includes(code) ? "⛅" :
  [45,48].includes(code) ? "🌫️" :
  [51,53,55,61,63,65,80,81,82].includes(code) ? "🌧️" :
  [95,96,99].includes(code) ? "⛈️" : "🌤️";

const fmt = (v,d=0) =>
  v === null || v === undefined || !Number.isFinite(Number(v))
    ? "--"
    : Number(v).toFixed(d);

const direction = degrees => {
  if (degrees == null || !Number.isFinite(Number(degrees))) {
    return "--";
  }

  return ["N","NE","E","SE","S","SW","W","NW"][
    Math.round(Number(degrees)/45)%8
  ] + ` (${Math.round(degrees)}°)`;
};

const timeLabel = iso =>
  new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });

const dayLabel = iso =>
  new Date(iso + "T12:00:00").toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric"
  });

function setStatus(id, msg, kind="good") {
  const el = $(id);
  el.textContent = msg;
  el.className = "metric-status " + kind;
}

function setConnection(text, ok=true) {
  const el = $("connectionStatus");
  el.textContent = text;
  el.className = "live-dot " + (ok ? "" : "offline");
}

function seaStatus(h) {
  if (h == null) return ["Marine data unavailable", "warn"];
  if (h < .5) return ["Calm modelled sea", "good"];
  if (h < 1.25) return ["Slight sea · use caution", "warn"];
  if (h < 2.5) return ["Moderate sea · caution", "warn"];

  return ["High waves · avoid small boats", "danger"];
}

function windStatus(s) {
  if (s == null) return ["Wind data unavailable", "warn"];
  if (s < 15) return ["Light wind", "good"];
  if (s < 30) return ["Moderate wind", "warn"];
  if (s < 40) return ["Strong wind · caution", "danger"];

  return ["Very strong wind", "danger"];
}

// FETCH WEATHER AND MARINE DATA

async function fetchForecast() {
  const { latitude, longitude } = currentLocation;
  const btn = $("refreshBtn");

  btn.classList.add("spinning");
  $("updatedLabel").textContent = "Fetching latest forecast…";
  setConnection("Updating", true);

  if (requestController) {
    requestController.abort();
  }

  requestController = new AbortController();

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&forecast_days=7&wind_speed_unit=kmh&timezone=auto`;

  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${latitude}&longitude=${longitude}&current=wave_height,wave_period,wave_direction,sea_surface_temperature&hourly=wave_height,wave_period,wave_direction&forecast_days=7&timezone=auto&cell_selection=sea`;

  try {
    const [wr, mr] = await Promise.all([
      fetch(weatherUrl, { signal: requestController.signal }),
      fetch(marineUrl, { signal: requestController.signal })
    ]);

    if (!wr.ok) {
      throw new Error(`Weather service returned ${wr.status}`);
    }

    const weather = await wr.json();
    let marine = null;

    if (mr.ok) {
      marine = await mr.json();
    } else {
      console.warn("Marine forecast unavailable:", mr.status);
    }

    latestWeather = weather;
    latestMarine = marine;

    renderDashboard(weather, marine);

    setConnection("Live forecast", true);

    $("updatedLabel").textContent =
      "Updated " +
      new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit"
      });

  } catch (err) {
    if (err.name === "AbortError") return;

    console.error(err);
    setConnection("Connection issue", false);
    $("updatedLabel").textContent = "Could not update";
    $("currentDescription").textContent = "Forecast unavailable";

    $("hourlyForecast").innerHTML =
      `<div class="loading-row error">
        ${err.message}. Check your internet connection and press refresh.
      </div>`;

  } finally {
    btn.classList.remove("spinning");
  }
}

// DISPLAY DASHBOARD DATA

function renderDashboard(w, m) {
  const c = w.current || {};
  const mc = m?.current || {};
  const h = w.hourly || {};
  const mh = m?.hourly || {};

  const idx = Math.max(
    0,
    h.time?.findIndex(t => t >= c.time) ?? 0
  );

  $("placeName").textContent = currentLocation.name;

  $("coordinates").textContent =
    `${Math.abs(currentLocation.latitude).toFixed(2)}° ${currentLocation.latitude >= 0 ? "N" : "S"}, ` +
    `${Math.abs(currentLocation.longitude).toFixed(2)}° ${currentLocation.longitude >= 0 ? "E" : "W"}`;

  const temp = Number(c.temperature_2m);

  $("currentTemp").textContent =
    (Number.isFinite(temp)
      ? (useFahrenheit ? fmt(temp * 9/5 + 32) : fmt(temp))
      : "--") + "°";

  $("currentDescription").textContent =
    weatherCodes[c.weather_code] || "Current weather";

  $("currentTime").textContent =
    c.time ? "As of " + timeLabel(c.time) : "Current conditions";

  $("currentWind").textContent =
    "Wind " + fmt(c.wind_speed_10m) + " km/h";

  $("daySummary").textContent =
    `${weatherCodes[c.weather_code] || "Weather"} · ${windStatus(c.wind_speed_10m)[0]}`;

  // WIND
  $("windValue").innerHTML =
    `${fmt(c.wind_speed_10m)} <small>km/h</small>`;

  let [ws, wk] = windStatus(c.wind_speed_10m);
  setStatus("windStatus", ws, wk);

  // WAVES
  $("waveValue").innerHTML =
    `${fmt(mc.wave_height, 1)} <small>m</small>`;

  let [ss, sk] = seaStatus(mc.wave_height);
  setStatus("waveStatus", ss, sk);

  // WAVE PERIOD
  $("periodValue").innerHTML =
    `${fmt(mc.wave_period)} <small>s</small>`;

  // RAIN
  const rain = h.precipitation_probability?.[idx];

  $("rainValue").innerHTML =
    `${fmt(rain)} <small>%</small>`;

  setStatus(
    "rainStatus",
    rain == null
      ? "Rain chance unavailable"
      : rain >= 60
        ? "High chance of rain"
        : rain >= 30
          ? "Possible rain"
          : "Low chance of rain",
    rain >= 60 ? "warn" : "good"
  );

  // HUMIDITY AND GUSTS
  $("humidityValue").innerHTML =
    `${fmt(c.relative_humidity_2m)} <small>%</small>`;

  $("gustValue").innerHTML =
    `${fmt(c.wind_gusts_10m)} <small>km/h</small>`;

  setStatus(
    "gustStatus",
    c.wind_gusts_10m >= 40
      ? "Strong gusts · caution"
      : "Peak wind gust",
    c.wind_gusts_10m >= 40 ? "danger" : "good"
  );

  // MARINE DETAILS
  $("waveDirection").textContent =
    direction(mc.wave_direction);

  $("windDirection").textContent =
    direction(c.wind_direction_10m);

  $("seaTemp").textContent =
    mc.sea_surface_temperature == null
      ? "Unavailable"
      : fmt(mc.sea_surface_temperature, 1) + " °C";

  $("visibility").textContent =
    h.visibility?.[idx] == null
      ? "--"
      : fmt(h.visibility[idx] / 1000, 1) + " km";

  renderHourly(h, mh, c.time);
  renderDaily(w.daily);
  renderCharts(h, mh, idx);
  renderSafety(c, mc);
}

// HOURLY FORECAST

function renderHourly(h, mh, currentTime) {
  if (!h.time) {
    $("hourlyForecast").innerHTML =
      '<div class="loading-row">Hourly forecast unavailable.</div>';
    return;
  }

  let start = h.time.findIndex(t => t >= currentTime);
  if (start < 0) start = 0;

  const rows = [];

  for (
    let i = start;
    i < Math.min(start + 24, h.time.length);
    i += 3
  ) {
    const mi = mh.time?.indexOf(h.time[i]) ?? -1;
    const wave = mi >= 0 ? mh.wave_height?.[mi] : null;

    rows.push(`
      <div class="forecast-row">
        <strong>${i === start ? "Now" : timeLabel(h.time[i])}</strong>
        <span class="sky">${weatherIcon(h.weather_code[i])}</span>
        <span>${fmt(h.wind_speed_10m[i])} km/h</span>
        <span>${fmt(wave, 1)} m</span>
        <span>${fmt(h.precipitation_probability?.[i])}%</span>
      </div>
    `);
  }

  $("hourlyForecast").innerHTML = rows.join("");
}

// 7-DAY FORECAST

function renderDaily(d) {
  if (!d?.time) {
    $("dailyForecast").innerHTML =
      '<div class="loading-row">Daily forecast unavailable.</div>';
    return;
  }

  $("dailyForecast").innerHTML = d.time.map((day, i) => `
    <article class="day-card">
      <span>${i === 0 ? "Today" : dayLabel(day)}</span>
      <b class="day-icon">${weatherIcon(d.weather_code[i])}</b>
      <strong>
        ${fmt(useFahrenheit
          ? d.temperature_2m_max[i] * 9/5 + 32
          : d.temperature_2m_max[i])}°
        <small>
          / ${fmt(useFahrenheit
            ? d.temperature_2m_min[i] * 9/5 + 32
            : d.temperature_2m_min[i])}°
        </small>
      </strong>
      <small>${weatherCodes[d.weather_code[i]] || "Forecast"}</small>
      <small>Rain ${fmt(d.precipitation_probability_max?.[i])}%</small>
      <small>Wind ${fmt(d.wind_speed_10m_max?.[i])} km/h</small>
    </article>
  `).join("");
}

// DRAW CHARTS

function drawChart(canvasId, values, color, unit) {
  const canvas = $(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const width = canvas.clientWidth || 500;
  const height = 150;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const data = (values || [])
    .slice(0, 24)
    .filter(v => v != null && Number.isFinite(Number(v)))
    .map(Number);

  if (data.length < 2) {
    ctx.fillStyle = "#8d9bad";
    ctx.font = "11px Manrope";
    ctx.fillText("Chart data unavailable", 12, 30);
    return;
  }

  const pad = { l: 28, r: 10, t: 12, b: 24 };
  const max = Math.max(...data) * 1.15 || 1;
  const min = Math.min(0, ...data);

  const x = i =>
    pad.l + i * (width - pad.l - pad.r) / (data.length - 1);

  const y = v =>
    height - pad.b -
    (v - min) / (max - min || 1) *
    (height - pad.t - pad.b);

  ctx.strokeStyle = "#29384a";
  ctx.lineWidth = 1;

  for (let j = 0; j < 4; j++) {
    const yy = pad.t +
      j * (height - pad.t - pad.b) / 3;

    ctx.beginPath();
    ctx.moveTo(pad.l, yy);
    ctx.lineTo(width - pad.r, yy);
    ctx.stroke();
  }

  ctx.beginPath();
  data.forEach((v, i) =>
    i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))
  );

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.lineTo(x(data.length - 1), height - pad.b);
  ctx.lineTo(x(0), height - pad.b);
  ctx.closePath();

  ctx.globalAlpha = .12;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#8d9bad";
  ctx.font = "9px Manrope";
  ctx.fillText(fmt(Math.max(...data), 1) + " " + unit, pad.l, 10);
  ctx.fillText("Now", pad.l, height - 5);
  ctx.fillText("+" + (data.length - 1) + "h", width - 42, height - 5);
}

function renderCharts(h, m, idx) {
  drawChart(
    "windChart",
    h.wind_speed_10m?.slice(idx),
    "#39a9f5",
    "km/h"
  );

  drawChart(
    "waveChart",
    m?.wave_height?.slice(0, 24),
    "#27c7d8",
    "m"
  );
}

// FISHING SAFETY ASSESSMENT

function renderSafety(c, m) {
  const wind = Number(c?.wind_speed_10m);
  const gust = Number(c?.wind_gusts_10m);
  const wave = Number(m?.wave_height);
  const weatherCode = Number(c?.weather_code);

  const hasWind = Number.isFinite(wind);
  const hasWave = Number.isFinite(wave);

  let level;
  let title;
  let message;
  let kind;

  if (!hasWind || !hasWave) {
    level = "DATA INCOMPLETE";
    title = "Safety status cannot be confirmed";
    message =
      "Weather or marine data is unavailable for this location. " +
      "Do not treat missing readings as safe conditions. Check PAGASA marine bulletins " +
      "and local authorities before making a trip.";
    kind = "warn";
  } else if (
    wind >= 30 ||
    (Number.isFinite(gust) && gust >= 40) ||
    wave >= 2.5 ||
    [95, 96, 99].includes(weatherCode) ||
    [65, 82].includes(weatherCode)
  ) {
    level = "HIGH RISK";
    title = "Consider postponing your trip";
    message =
      "Forecast values indicate potentially hazardous conditions, especially for small boats. " +
      "Do not rely on this dashboard alone. Check official warnings and follow Coast Guard " +
      "or local authority instructions.";
    kind = "danger";
  } else if (
    wind >= 15 ||
    (Number.isFinite(gust) && gust >= 25) ||
    wave >= 1.25 ||
    [61, 63, 80, 81].includes(weatherCode)
  ) {
    level = "USE CAUTION";
    title = "Review conditions carefully";
    message =
      "Wind, rain, or wave conditions may need extra caution. Check official marine advisories, " +
      "local conditions, vessel limits, and crew readiness before deciding whether to depart.";
    kind = "warn";
  } else {
    level = "LOWER MODELLED RISK";
    title = "Conditions look relatively calmer";
    message =
      "The available model shows relatively lower wind and wave values. This is not a guarantee " +
      "that conditions are safe. Check official marine bulletins, tides, local sea conditions, " +
      "and your boat limits before departure.";
    kind = "good";
  }

  $("safetyTitle").textContent = title;
  $("safetyMessage").textContent = message;
  $("safetyTag").textContent = level;
  $("safety").classList.remove("good", "warn", "danger");
  $("safety").classList.add(kind);
}

// LOCATION SEARCH — PHILIPPINES ONLY

async function searchLocation(query) {
  const box = $("searchResults");
  box.hidden = false;
  box.textContent = "Searching Philippine locations…";

  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}` +
    `&count=10&language=en&format=json&countryCode=PH`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Location service returned ${response.status}. Please try again.`);
  }

  const data = await response.json();

  const results = (data.results || []).filter(
    place => String(place.country_code || "").toUpperCase() === "PH"
  );

  if (!results.length) {
    throw new Error(
      "No matching Philippine location found. Try the city or municipality name, or a nearby town within the province."
    );
  }

  box.replaceChildren();

  results.forEach(place => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result";

    const name = document.createElement("b");
    name.textContent = place.name || "Unnamed location";

    const details = document.createElement("span");
    const area = [
      place.admin2,
      place.admin1,
      place.country || "Philippines"
    ].filter(Boolean);

    details.textContent = [...new Set(area)].join(", ");

    button.append(name, details);
    button.addEventListener("click", () => selectLocation(place));
    box.appendChild(button);
  });
}

async function selectLocation(place) {
  currentLocation = {
    name: [
      place.name,
      place.admin2,
      place.admin1,
      place.country || "Philippines"
    ]
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index)
      .join(", "),
    latitude: Number(place.latitude),
    longitude: Number(place.longitude)
  };

  $("searchResults").hidden = true;
  $("placeInput").value = "";

  await fetchForecast();
}

// SEARCH FORM

$("locationForm").addEventListener("submit", async e => {
  e.preventDefault();

  const q = $("placeInput").value.trim();
  if (!q) return;

  $("searchResults").hidden = true;

  try {
    await searchLocation(q);
  } catch (err) {
    $("searchResults").hidden = false;
    $("searchResults").replaceChildren();

    const error = document.createElement("div");
    error.className = "loading-row error";
    error.textContent = err.message;

    $("searchResults").appendChild(error);
  }
});

// REFRESH BUTTON

$("refreshBtn").addEventListener("click", fetchForecast);

// USE CURRENT LOCATION

$("locateBtn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by this browser.");
    return;
  }

  $("placeName").textContent = "Getting your location…";

  navigator.geolocation.getCurrentPosition(
    async pos => {
      currentLocation = {
        name: "Your current location",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude
      };

      await fetchForecast();
    },

    () => {
      alert(
        "Location access was denied or unavailable. " +
        "You can search for a town instead."
      );
    },

    {
      enableHighAccuracy: false,
      timeout: 10000
    }
  );
});

// CELSIUS / FAHRENHEIT SWITCH

$("currentTemp").title =
  "Click to switch between Celsius and Fahrenheit";

$("currentTemp").style.cursor = "pointer";

$("currentTemp").addEventListener("click", () => {
  if (!latestWeather) return;

  useFahrenheit = !useFahrenheit;
  renderDashboard(latestWeather, latestMarine);
});

// SIDEBAR NAVIGATION

document.querySelectorAll(".nav-item").forEach(a => {
  a.addEventListener("click", () => {
    document.querySelectorAll(".nav-item")
      .forEach(n => n.classList.remove("active"));

    a.classList.add("active");
  });
});

// REDRAW CHARTS WHEN WINDOW RESIZES

let resizeTimer;

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);

  resizeTimer = setTimeout(() => {
    if (latestWeather) {
      renderCharts(
        latestWeather.hourly,
        latestMarine?.hourly,
        Math.max(
          0,
          latestWeather.hourly.time.findIndex(
            t => t >= latestWeather.current.time
          )
        )
      );
    }
  }, 150);
});

// START APPLICATION

fetchForecast();
