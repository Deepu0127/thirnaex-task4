
"use strict";

// ======================================
// DOM ELEMENTS
// ======================================

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-btn");
const statusMessage = document.getElementById("status-message");

const weatherDashboard = document.getElementById("weather-dashboard");
const welcomeMessage = document.getElementById("welcome-message");

const cityName = document.getElementById("city-name");
const countryName = document.getElementById("country-name");
const weatherDate = document.getElementById("weather-date");

const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weather-description");
const feelsLike = document.getElementById("feels-like");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const pressure = document.getElementById("pressure");
const cloudCover = document.getElementById("cloud-cover");
const lastUpdated = document.getElementById("last-updated");


// ======================================
// WEATHER CODE MAPPING
// ======================================

function getWeatherInfo(code) {

    const weatherConditions = {
        0: {
            description: "Clear Sky",
            icon: "☀️"
        },

        1: {
            description: "Mainly Clear",
            icon: "🌤️"
        },

        2: {
            description: "Partly Cloudy",
            icon: "⛅"
        },

        3: {
            description: "Overcast",
            icon: "☁️"
        },

        45: {
            description: "Fog",
            icon: "🌫️"
        },

        48: {
            description: "Depositing Rime Fog",
            icon: "🌫️"
        },

        51: {
            description: "Light Drizzle",
            icon: "🌦️"
        },

        53: {
            description: "Moderate Drizzle",
            icon: "🌦️"
        },

        55: {
            description: "Dense Drizzle",
            icon: "🌧️"
        },

        61: {
            description: "Slight Rain",
            icon: "🌧️"
        },

        63: {
            description: "Moderate Rain",
            icon: "🌧️"
        },

        65: {
            description: "Heavy Rain",
            icon: "🌧️"
        },

        71: {
            description: "Slight Snowfall",
            icon: "🌨️"
        },

        73: {
            description: "Moderate Snowfall",
            icon: "🌨️"
        },

        75: {
            description: "Heavy Snowfall",
            icon: "❄️"
        },

        80: {
            description: "Rain Showers",
            icon: "🌦️"
        },

        81: {
            description: "Moderate Rain Showers",
            icon: "🌧️"
        },

        82: {
            description: "Violent Rain Showers",
            icon: "⛈️"
        },

        95: {
            description: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            description: "Thunderstorm with Hail",
            icon: "⛈️"
        },

        99: {
            description: "Heavy Thunderstorm with Hail",
            icon: "⛈️"
        }
    };

    return weatherConditions[code] || {
        description: "Unknown Weather",
        icon: "🌍"
    };
}


// ======================================
// FETCH CITY COORDINATES
// ======================================

async function getCityCoordinates(city) {

    const geocodingURL =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(geocodingURL);

    if (!response.ok) {
        throw new Error("Unable to search for the city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    return data.results[0];
}


// ======================================
// FETCH WEATHER DATA
// ======================================

async function getWeatherData(latitude, longitude) {

    const weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m&timezone=auto`;

    const response = await fetch(weatherURL);

    if (!response.ok) {
        throw new Error("Unable to retrieve weather data.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather data is currently unavailable.");
    }

    return data;
}


// ======================================
// DISPLAY WEATHER DATA
// ======================================

function displayWeather(location, data) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent = location.name;

    countryName.textContent =
        [location.admin1, location.country]
            .filter(Boolean)
            .filter((value, index, array) => array.indexOf(value) === index)
            .join(", ");

    weatherDate.textContent =
        `Local time: ${current.time.replace("T", " ")}`;

    weatherIcon.textContent = weather.icon;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent =
        weather.description;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    pressure.textContent =
        `${Math.round(current.pressure_msl)} hPa`;

    cloudCover.textContent =
        `${current.cloud_cover}%`;

    lastUpdated.textContent =
        `Weather time: ${current.time.replace("T", " ")}`;

    weatherDashboard.hidden = false;

    welcomeMessage.hidden = true;
}


// ======================================
// STATUS MESSAGE
// ======================================

function showStatus(message, type = "") {

    statusMessage.textContent = message;

    statusMessage.className = type;
}


// ======================================
// SEARCH WEATHER
// ======================================

async function searchWeather(city) {

    showStatus("Searching for weather data...");

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    try {

        // First request: get city coordinates

        const location = await getCityCoordinates(city);

        // Second request: get weather using coordinates

        const weatherData = await getWeatherData(
            location.latitude,
            location.longitude
        );

        // Display the returned JSON data

        displayWeather(location, weatherData);

        showStatus("Weather data loaded successfully.", "success");

    } catch (error) {

        console.error("Weather API Error:", error);

        showStatus(
            error.message || "Something went wrong. Please try again.",
            "error"
        );

    } finally {

        searchButton.disabled = false;
        searchButton.textContent = "Search";

    }

}


// ======================================
// FORM EVENT
// ======================================

weatherForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {

        showStatus("Please enter a city name.", "error");

        return;

    }

    searchWeather(city);

});


// ======================================
// INITIALIZATION
// ======================================

showStatus("Search for a city to view its weather.");
