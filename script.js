// API_KEY is now loaded from config.js

// DOM Elements
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const errorMessage = document.getElementById('error-message');

const cityNameEl = document.getElementById('city-name');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const weatherIconEl = document.getElementById('weather-icon');
const weatherConditionEl = document.getElementById('weather-condition');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const feelsLikeEl = document.getElementById('feels-like');

// New DOM Elements
const setHomeBtn = document.getElementById('set-home-btn');
const goHomeBtn = document.getElementById('go-home-btn');
const unitToggleBtn = document.getElementById('unit-toggle-btn');
const chartTabs = document.querySelectorAll('.chart-tab');

// State Variables
let forecastChart = null;
let currentCityData = null;
let currentForecastData = null;
let currentViewMode = '24h';
let currentUnit = localStorage.getItem('weatherUnit') || 'metric';
let currentTempSymbol = currentUnit === 'metric' ? '°C' : '°F';
let currentSpeedSymbol = currentUnit === 'metric' ? 'km/h' : 'mph';

// Initialize Activity
document.addEventListener('DOMContentLoaded', () => {
    unitToggleBtn.textContent = currentTempSymbol;

    // Load home city if exists
    const savedHomeCity = localStorage.getItem('weatherHomeCity');
    if (savedHomeCity) {
        goHomeBtn.classList.remove('hidden');
        fetchWeatherData(savedHomeCity);
    } else {
        fetchWeatherData('New York');
    }

    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // Set Home Button listener
    setHomeBtn.addEventListener('click', () => {
        if (!currentCityData) return;
        const cityName = currentCityData.name;
        localStorage.setItem('weatherHomeCity', cityName);
        checkHomeCityStatus(cityName);
    });

    // Go Home Button listener
    goHomeBtn.addEventListener('click', () => {
        const savedHomeCity = localStorage.getItem('weatherHomeCity');
        if (savedHomeCity) {
            fetchWeatherData(savedHomeCity);
        }
    });

    // Unit Toggle listener
    unitToggleBtn.addEventListener('click', () => {
        currentUnit = currentUnit === 'metric' ? 'imperial' : 'metric';
        currentTempSymbol = currentUnit === 'metric' ? '°C' : '°F';
        currentSpeedSymbol = currentUnit === 'metric' ? 'km/h' : 'mph';
        
        localStorage.setItem('weatherUnit', currentUnit);
        unitToggleBtn.textContent = currentTempSymbol;
        
        // Re-render from cached data instead of making API calls
        if (currentCityData && currentForecastData) {
            updateCurrentWeatherUI(currentCityData);
            updateForecastChart(currentForecastData);
        }
    });

    // Chart Tabs listeners
    chartTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            // Remove active from all
            chartTabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked
            e.target.classList.add('active');
            
            currentViewMode = e.target.getAttribute('data-view');
            if (currentForecastData) {
                updateForecastChart(currentForecastData);
            }
        });
    });
});

function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
        cityInput.value = '';
    }
}

async function fetchWeatherData(city) {
    errorMessage.classList.add('hidden');
    try {
        // Always fetch metric data once, converting everything on the fly prevents excessive API calls
        const currentRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`);
        if (!currentRes.ok) throw new Error('City not found');
        const currentData = await currentRes.json();

        // Fetch 5-Day Forecast
        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`);
        if (!forecastRes.ok) throw new Error('Forecast data not found');
        const forecastData = await forecastRes.json();

        currentCityData = currentData;
        currentForecastData = forecastData;

        updateCurrentWeatherUI(currentData);
        updateForecastChart(forecastData);
    } catch (error) {
        console.error('Error fetching weather data:', error);
        errorMessage.classList.remove('hidden');
    }
}

function formatTemp(celsius) {
    return currentUnit === 'imperial' ? Math.round((celsius * 9/5) + 32) : Math.round(celsius);
}

function formatSpeed(metersPerSec) {
    return currentUnit === 'imperial' ? Math.round(metersPerSec * 2.23694) : Math.round(metersPerSec * 3.6);
}

function updateCurrentWeatherUI(data) {
    cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
    
    // Format Date: e.g. "Tuesday, Mar 24, 2026"
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', dateOptions);

    currentTempEl.textContent = formatTemp(data.main.temp);
    document.querySelector('.temp-container .unit').textContent = currentTempSymbol;
    
    const iconCode = data.weather[0].icon;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIconEl.classList.remove('hidden');
    
    weatherConditionEl.textContent = data.weather[0].description;
    
    humidityEl.textContent = `${data.main.humidity}%`;
    
    windSpeedEl.textContent = `${formatSpeed(data.wind.speed)} ${currentSpeedSymbol}`;
    feelsLikeEl.textContent = `${formatTemp(data.main.feels_like)}${currentTempSymbol}`;
    
    checkHomeCityStatus(data.name);
}

function checkHomeCityStatus(currentCity) {
    const savedHomeCity = localStorage.getItem('weatherHomeCity');
    const icon = setHomeBtn.querySelector('i');
    
    // Show/hide the Go Home button based on if a home is set
    if (savedHomeCity) {
        goHomeBtn.classList.remove('hidden');
    } else {
        goHomeBtn.classList.add('hidden');
    }
    
    if (savedHomeCity && savedHomeCity.toLowerCase() === currentCity.toLowerCase()) {
        setHomeBtn.classList.add('active');
        icon.classList.remove('ph');
        icon.classList.add('ph-fill');
        // Hide Go Home button if we are already viewing the home city
        goHomeBtn.classList.add('hidden');
    } else {
        setHomeBtn.classList.remove('active');
        icon.classList.remove('ph-fill');
        icon.classList.add('ph');
    }
}

function updateForecastChart(data) {
    const chartData = extractChartData(data, currentViewMode);

    const ctx = document.getElementById('forecast-chart').getContext('2d');
    
    if (forecastChart) {
        forecastChart.destroy();
    }

    const isRain = currentViewMode === '5d-rain';
    
    // Gradient definitions
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    const borderColor = isRain ? '#0ea5e9' : '#3b82f6'; // Light blue for rain, standard for temp
    const bgColorStart = isRain ? 'rgba(14, 165, 233, 0.5)' : 'rgba(59, 130, 246, 0.5)';
    const bgColorEnd = isRain ? 'rgba(14, 165, 233, 0.0)' : 'rgba(59, 130, 246, 0.0)';
    
    gradient.addColorStop(0, bgColorStart);
    gradient.addColorStop(1, bgColorEnd);

    forecastChart = new Chart(ctx, {
        type: isRain ? 'bar' : 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: isRain ? 'Precipitation %' : `Temperature (${currentTempSymbol})`,
                data: chartData.values,
                borderColor: borderColor,
                backgroundColor: isRain ? bgColorStart : gradient,
                borderWidth: isRain ? 0 : 3,
                borderRadius: isRain ? 4 : 0,
                pointBackgroundColor: '#1e1b4b',
                pointBorderColor: borderColor,
                pointBorderWidth: 2,
                pointRadius: isRain ? 0 : 4,
                pointHoverRadius: isRain ? 0 : 6,
                fill: !isRain,
                tension: 0.4 
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#f8fafc',
                    bodyColor: '#f8fafc',
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return isRain ? `${context.parsed.y}%` : `${context.parsed.y}${currentTempSymbol}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.1)', drawBorder: false },
                    ticks: { color: '#94a3b8', maxRotation: 45, minRotation: 45 }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.1)', drawBorder: false },
                    min: isRain ? 0 : undefined,
                    max: isRain ? 100 : undefined,
                    ticks: {
                        color: '#94a3b8',
                        callback: function(value) {
                            return isRain ? value + '%' : value + currentTempSymbol;
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

function extractChartData(data, mode) {
    const labels = [];
    const values = [];

    if (mode === '24h') {
        const slice = data.list.slice(0, 8);
        slice.forEach(item => {
            const date = new Date(item.dt * 1000);
            labels.push(date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }));
            values.push(formatTemp(item.main.temp));
        });
    } else if (mode === '5d-temp') {
        data.list.forEach((item, index) => {
            if (index % 4 === 0) {
                const date = new Date(item.dt * 1000);
                const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' });
                const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                labels.push(`${dayStr} ${timeStr}`);
                values.push(formatTemp(item.main.temp));
            }
        });
    } else if (mode === '5d-rain') {
        data.list.forEach((item, index) => {
            if (index % 4 === 0) {
                const date = new Date(item.dt * 1000);
                const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' });
                const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                labels.push(`${dayStr} ${timeStr}`);
                values.push(Math.round(item.pop * 100)); // probability of precipitation
            }
        });
    }

    return { labels, values };
}
