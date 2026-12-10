# 🌊 SeaSafe – Marine Weather Dashboard

**Check the sky and sea before heading out.**

SeaSafe is a web-based Marine Weather Dashboard designed to help fisherfolk monitor weather conditions and sea conditions before planning their fishing trips. It provides current weather information, marine forecasts, and safety assessments to help users make more informed decisions before going out to sea.

The system uses the Open-Meteo Forecast API, Marine API, and Geocoding API to retrieve weather and ocean data for different locations in the Philippines.

---

## 📌 Features

### 1. Weather Overview
- Displays current temperature and weather conditions.
- Shows current local time and wind speed.
- Provides a short summary of today's weather.

### 2. Philippine Location Search
- Search for cities, municipalities, and provinces across the Philippines.
- Uses the Open-Meteo Geocoding API.
- Automatically retrieves the selected location's coordinates.
- Updates the dashboard based on the selected location.

### 3. Weather Indicators
Displays important weather information, including:
- Wind Speed (km/h)
- Wave Height (meters)
- Wave Period (seconds)
- Rain Probability (%)
- Air Humidity (%)
- Wind Gusts (km/h)

### 4. Marine Conditions
Provides additional ocean information:
- Wave Direction
- Wind Direction
- Sea Surface Temperature
- Estimated Visibility

### 5. Hourly Forecast
- Displays the upcoming 24-hour forecast.
- Shows weather conditions, wind speed, wave height, and rain probability.

### 6. 7-Day Weather Forecast
- Displays a seven-day weather outlook.
- Shows daily maximum and minimum temperatures.
- Includes weather conditions, rain probability, and maximum wind speed.

### 7. Weather Trends
- Displays a wind speed chart.
- Displays a wave height chart.
- Helps users observe changes in weather and sea conditions.

### 8. Fishing Safety Assessment
Provides a model-based safety assessment using available weather and marine data:
- **Lower Modelled Risk** – Relatively calmer forecast conditions.
- **Use Caution** – Conditions may require additional precautions.
- **High Risk** – Potentially hazardous forecast conditions.
- **Data Incomplete** – Available information is insufficient to assess conditions.

### 9. Additional Functions
- Refresh forecast button.
- Use current location through browser geolocation.
- Switch temperature between Celsius and Fahrenheit by clicking the displayed temperature.
- Responsive design for desktop, tablet, and mobile devices.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Website design and layout |
| JavaScript | Functionality and API integration |
| Open-Meteo Forecast API | Weather information |
| Open-Meteo Marine API | Marine and wave information |
| Open-Meteo Geocoding API | Philippine location search |
| HTML Canvas | Weather trend charts |
| Google Fonts – Manrope | Typography |

---

## 📂 Project Structure

```text
SeaSafe-Marine-Weather-Dashboard/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

**File Description:**

- `index.html` – Contains the main structure and sections of the dashboard.
- `style.css` – Contains the website styling, colors, layouts, and responsive design.
- `script.js` – Handles API requests, location searching, weather updates, charts, and safety assessments.
- `README.md` – Contains the project description, features, technologies, and setup instructions.

---

## 🚀 How to Run the Project

1. Download or clone this repository.
2. Open the project folder using Visual Studio Code.
3. Make sure the following files are inside the project folder:
   - `index.html`
   - `style.css`
   - `script.js`
4. Open the project using the **Live Server** extension in Visual Studio Code.
5. Wait for the dashboard to retrieve the latest available weather and marine forecast data.
6. Search for a Philippine city or municipality to view its weather and marine conditions.

**Note:** An active internet connection is required to retrieve data from the Open-Meteo APIs. Browser location access is also required when using the current-location feature.

---

## 🌐 APIs Used

SeaSafe uses the following free weather data services:

**1. Open-Meteo Forecast API**

https://open-meteo.com/en/docs

Used to retrieve:
- Current weather conditions
- Temperature
- Humidity
- Wind speed and direction
- Wind gusts
- Rain probability
- Hourly and daily forecasts

**2. Open-Meteo Marine API**

https://open-meteo.com/en/docs/marine-weather-api

Used to retrieve:
- Wave height
- Wave period
- Wave direction
- Sea surface temperature

**3. Open-Meteo Geocoding API**

https://open-meteo.com/en/docs/geocoding-api

Used to search for locations and retrieve their geographical coordinates.

---

## 🎯 Project Purpose

The main purpose of SeaSafe is to provide fisherfolk with accessible weather and marine forecast information before planning their fishing activities.

By combining weather forecasts and marine conditions in one dashboard, users can better understand possible changes in wind, waves, rainfall, and other environmental conditions.

The project aims to promote awareness, preparation, and responsible fishing practices.

---

## ⚠️ Important Safety Disclaimer

SeaSafe is an educational marine weather dashboard. It is not an official weather warning system, navigation tool, or rescue service.

Forecast information is based on weather and marine models, which may have limitations, especially near coastlines.

Always check official advisories from **PAGASA**, the **Philippine Coast Guard**, and local authorities before going out to sea.

Never rely on SeaSafe alone when making fishing or boating decisions.

---

## 👨‍💻 Developer

**Project Name:** SeaSafe – Marine Weather Dashboard  
**Project Type:** Web-Based Application  
**Development Tools:** Visual Studio Code  
**Programming Languages:** HTML, CSS, and JavaScript  
**Weather Data Provider:** Open-Meteo

---

**SeaSafe – Plan Smart. Return Safely. 🌊**
