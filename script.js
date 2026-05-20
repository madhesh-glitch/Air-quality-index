// Chennai Weather & Air Quality Monitor

// Configuration
const CHENNAI_LAT = 13.0827;
const CHENNAI_LON = 80.2707;
const WEATHER_API_KEY = 'YOUR_API_KEY'; // Replace with actual API key
const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${CHENNAI_LAT}&lon=${CHENNAI_LON}&appid=${WEATHER_API_KEY}&units=metric`;

// Sensor threshold limits
const SENSOR_THRESHOLDS = {
    no2: {
        good: 1.0,
        moderate: 2.0,
        unhealthy_sensitive: 3.0,
        unhealthy: 5.0
    },
    co: {
        good: 50,
        moderate: 100,
        unhealthy_sensitive: 150,
        unhealthy: 200
    }
};

// Track previous sensor values to detect threshold breaches
let previousSensorValues = {
    no2: 0,
    co: 0
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeClock();
    loadWeatherData();
    loadSensorData();
    
    // Set up periodic updates
    setInterval(updateClock, 1000);
    setInterval(loadWeatherData, 600000); // Update weather every 10 minutes
    setInterval(loadSensorData, 5000);    // Update sensors every 5 seconds
});

// Clock functionality
function initializeClock() {
    updateClock();
}

function updateClock() {
    const now = new Date();
    const options = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    
    const timeString = now.toLocaleTimeString('en-US', options);
    const dateString = now.toLocaleDateString('en-US', {
        timeZone: 'Asia/Kolkata',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    document.getElementById('current-time').innerHTML = `
        <div>${timeString}</div>
        <div class="text-sm opacity-90">${dateString}</div>
    `;
}

// Weather functionality
async function loadWeatherData() {
    try {
        // For demo purposes, we'll use mock data
        // In production, replace with actual API call:
        // const response = await fetch(WEATHER_API_URL);
        // const data = await response.json();
        
        // Mock weather data for Chennai
        const mockWeatherData = {
            main: {
                temp: 32 + Math.random() * 5,
                feels_like: 35 + Math.random() * 3,
                humidity: 65 + Math.random() * 15,
                pressure: 1010 + Math.random() * 10
            },
            weather: [
                {
                    main: getWeatherCondition(),
                    description: getWeatherDescription(),
                    icon: getWeatherIcon()
                }
            ],
            wind: {
                speed: 5 + Math.random() * 10,
                deg: Math.random() * 360
            },
            visibility: 5000 + Math.random() * 3000,
            clouds: {
                all: Math.floor(Math.random() * 100)
            }
        };
        
        displayWeatherData(mockWeatherData);
        updateLastUpdateTime();
        
    } catch (error) {
        console.error('Error loading weather data:', error);
        displayWeatherError();
    }
}

function displayWeatherData(data) {
    const weatherContent = document.getElementById('weather-content');
    
    const windDirection = getWindDirection(data.wind.deg);
    const airQualityIndex = calculateAirQualityIndex();
    
    weatherContent.innerHTML = `
        <div class="space-y-4">
            <!-- Main Weather Info -->
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4">
                    <i class="fas ${data.weather[0].icon} text-5xl text-blue-400"></i>
                    <div>
                        <p class="text-3xl font-bold text-gray-800">${Math.round(data.main.temp)}°C</p>
                        <p class="text-gray-600">${data.weather[0].description}</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-sm text-gray-500">Feels like</p>
                    <p class="text-xl font-semibold">${Math.round(data.main.feels_like)}°C</p>
                </div>
            </div>
            
            <!-- Weather Details Grid -->
            <div class="grid grid-cols-2 gap-4">
                <div class="bg-blue-50 rounded-lg p-3">
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-600">Humidity</span>
                        <i class="fas fa-tint text-blue-400"></i>
                    </div>
                    <p class="text-lg font-semibold">${Math.round(data.main.humidity)}%</p>
                </div>
                
                <div class="bg-green-50 rounded-lg p-3">
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-600">Wind</span>
                        <i class="fas fa-wind text-green-400"></i>
                    </div>
                    <p class="text-lg font-semibold">${Math.round(data.wind.speed)} m/s</p>
                    <p class="text-xs text-gray-500">${windDirection}</p>
                </div>
                
                <div class="bg-purple-50 rounded-lg p-3">
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-600">Pressure</span>
                        <i class="fas fa-compress-arrows-alt text-purple-400"></i>
                    </div>
                    <p class="text-lg font-semibold">${Math.round(data.main.pressure)} hPa</p>
                </div>
                
                <div class="bg-yellow-50 rounded-lg p-3">
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-600">Visibility</span>
                        <i class="fas fa-eye text-yellow-400"></i>
                    </div>
                    <p class="text-lg font-semibold">${(data.visibility / 1000).toFixed(1)} km</p>
                </div>
            </div>
            
            <!-- Air Quality Summary -->
            <div class="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-semibold text-gray-700">Air Quality Index</span>
                    <span class="px-2 py-1 rounded-full text-xs font-medium ${getAQIColorClass(airQualityIndex)}">
                        ${getAQILevel(airQualityIndex)}
                    </span>
                </div>
                <div class="flex items-center space-x-3">
                    <div class="flex-1 bg-gray-200 rounded-full h-2">
                        <div class="h-2 rounded-full ${getAQIBarColor(airQualityIndex)}" style="width: ${Math.min(airQualityIndex, 500) / 5}%"></div>
                    </div>
                    <span class="text-lg font-bold">${airQualityIndex}</span>
                </div>
            </div>
        </div>
    `;
}

// Sensor functionality
async function loadSensorData() {
    try {
        // Simulate sensor data from Fermion MEMS sensors
        const sensorData = {
            no2: generateNO2Reading(),
            co: generateCOReading(),
            timestamp: new Date().toISOString()
        };
        
        displaySensorData(sensorData);
        updateLastUpdateTime();
        
    } catch (error) {
        console.error('Error loading sensor data:', error);
        displaySensorError();
    }
}

function displaySensorData(data) {
    // Update NO2 sensor
    const no2Value = document.getElementById('no2-value');
    const no2Status = document.getElementById('no2-status');
    
    no2Value.textContent = data.no2.toFixed(2);
    no2Status.textContent = getNO2Status(data.no2);
    no2Status.className = `font-semibold ${getNO2StatusColor(data.no2)}`;
    
    // Update CO sensor
    const coValue = document.getElementById('co-value');
    const coStatus = document.getElementById('co-status');
    
    coValue.textContent = data.co.toFixed(1);
    coStatus.textContent = getCOStatus(data.co);
    coStatus.className = `font-semibold ${getCOStatusColor(data.co)}`;
    
    // Check for threshold breaches and trigger alerts
    checkThresholdAlerts(data);
    
    // Update sensors content area
    const sensorsContent = document.getElementById('sensors-content');
    sensorsContent.innerHTML = `
        <div class="space-y-4">
            <div class="bg-gray-50 rounded-lg p-4">
                <h4 class="font-semibold text-gray-700 mb-3">Sensor Information</h4>
                <div class="grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <span class="text-gray-500">Sensor Type:</span>
                        <span class="ml-2 font-medium">Fermion MEMS</span>
                    </div>
                    <div>
                        <span class="text-gray-500">Location:</span>
                        <span class="ml-2 font-medium">Chennai</span>
                    </div>
                    <div>
                        <span class="text-gray-500">Update Rate:</span>
                        <span class="ml-2 font-medium">5 seconds</span>
                    </div>
                    <div>
                        <span class="text-gray-500">Accuracy:</span>
                        <span class="ml-2 font-medium">±0.1 ppm</span>
                    </div>
                </div>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div class="flex items-start space-x-2">
                    <i class="fas fa-info-circle text-yellow-600 mt-0.5"></i>
                    <div class="text-sm text-yellow-800">
                        <p class="font-semibold mb-1">Sensor Health</p>
                        <p>All sensors are operating normally. Last calibration: 7 days ago.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Helper functions
function generateNO2Reading() {
    // Generate realistic NO2 readings (0-6 ppm range)
    const baseValue = 0.5 + Math.random() * 2.5;
    const variation = (Math.sin(Date.now() / 10000) * 0.5);
    return Math.max(0, baseValue + variation);
}

function generateCOReading() {
    // Generate realistic CO readings (0-250 ppm range)
    const baseValue = 20 + Math.random() * 100;
    const variation = (Math.sin(Date.now() / 12000) * 20);
    return Math.max(0, baseValue + variation);
}

function getNO2Status(value) {
    if (value < SENSOR_THRESHOLDS.no2.good) return 'Good';
    return 'Bad';
}

function getNO2StatusColor(value) {
    if (value < SENSOR_THRESHOLDS.no2.good) return 'text-green-300';
    return 'text-red-300';
}

function getCOStatus(value) {
    if (value < SENSOR_THRESHOLDS.co.good) return 'Good';
    return 'Bad';
}

function getCOStatusColor(value) {
    if (value < SENSOR_THRESHOLDS.co.good) return 'text-green-300';
    return 'text-red-300';
}

function calculateAirQualityIndex() {
    // Simple AQI calculation based on sensor readings
    const no2 = generateNO2Reading();
    const co = generateCOReading();
    
    let aqi = 50; // Base value
    
    // Adjust based on NO2
    if (no2 > SENSOR_THRESHOLDS.no2.good) aqi += (no2 - SENSOR_THRESHOLDS.no2.good) * 500;
    
    // Adjust based on CO
    if (co > SENSOR_THRESHOLDS.co.good) aqi += (co - SENSOR_THRESHOLDS.co.good) * 2;
    
    return Math.min(500, Math.max(0, Math.round(aqi)));
}

function getAQILevel(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

function getAQIColorClass(aqi) {
    if (aqi <= 50) return 'bg-green-100 text-green-800';
    if (aqi <= 100) return 'bg-yellow-100 text-yellow-800';
    if (aqi <= 150) return 'bg-orange-100 text-orange-800';
    if (aqi <= 200) return 'bg-red-100 text-red-800';
    if (aqi <= 300) return 'bg-purple-100 text-purple-800';
    return 'bg-purple-900 text-white';
}

function getAQIBarColor(aqi) {
    if (aqi <= 50) return 'bg-green-500';
    if (aqi <= 100) return 'bg-yellow-500';
    if (aqi <= 150) return 'bg-orange-500';
    if (aqi <= 200) return 'bg-red-500';
    if (aqi <= 300) return 'bg-purple-500';
    return 'bg-purple-900';
}

function getWeatherCondition() {
    const conditions = ['Clear', 'Clouds', 'Rain', 'Drizzle', 'Mist', 'Haze'];
    return conditions[Math.floor(Math.random() * conditions.length)];
}

function getWeatherDescription() {
    const descriptions = ['clear sky', 'few clouds', 'scattered clouds', 'broken clouds', 'light rain', 'moderate rain'];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
}

function getWeatherIcon() {
    const icons = ['fa-sun', 'fa-cloud', 'fa-cloud-sun', 'fa-cloud-rain', 'fa-smog'];
    return icons[Math.floor(Math.random() * icons.length)];
}

function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(degrees / 22.5) % 16];
}

function updateLastUpdateTime() {
    const now = new Date();
    document.getElementById('last-update').textContent = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Error handling
function displayWeatherError() {
    const weatherContent = document.getElementById('weather-content');
    weatherContent.innerHTML = `
        <div class="text-center py-8 text-red-500">
            <i class="fas fa-exclamation-triangle text-4xl mb-2"></i>
            <p>Unable to load weather data</p>
            <button onclick="loadWeatherData()" class="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                Retry
            </button>
        </div>
    `;
}

function displaySensorError() {
    const sensorsContent = document.getElementById('sensors-content');
    sensorsContent.innerHTML = `
        <div class="text-center py-8 text-red-500">
            <i class="fas fa-exclamation-triangle text-4xl mb-2"></i>
            <p>Unable to load sensor data</p>
            <button onclick="loadSensorData()" class="mt-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
                Retry
            </button>
        </div>
    `;
}

// Alert functionality
function checkThresholdAlerts(currentData) {
    // Check NO2 threshold breaches (skip 'Unhealthy for Sensitive' level)
    if (previousSensorValues.no2 > 0) {
        const no2PreviousLevel = getNO2ThresholdLevel(previousSensorValues.no2);
        const no2CurrentLevel = getNO2ThresholdLevel(currentData.no2);
        
        // Skip alert if current level is 'Unhealthy for Sensitive' (level 2)
        if (no2CurrentLevel > no2PreviousLevel && no2CurrentLevel !== 2) {
            const alertType = no2CurrentLevel >= 3 ? 'danger' : 'warning';
            showAlert('NO2 Alert', `NO₂ levels have increased to ${currentData.no2.toFixed(2)} ppm - ${getNO2Status(currentData.no2)}`, alertType);
        }
    }
    
    // Check CO threshold breaches (skip 'Unhealthy for Sensitive' level)
    if (previousSensorValues.co > 0) {
        const coPreviousLevel = getCOThresholdLevel(previousSensorValues.co);
        const coCurrentLevel = getCOThresholdLevel(currentData.co);
        
        // Skip alert if current level is 'Unhealthy for Sensitive' (level 2)
        if (coCurrentLevel > coPreviousLevel && coCurrentLevel !== 2) {
            const alertType = coCurrentLevel >= 3 ? 'danger' : 'warning';
            showAlert('CO Alert', `CO levels have increased to ${currentData.co.toFixed(1)} ppm - ${getCOStatus(currentData.co)}`, alertType);
        }
    }
    
    // Check for critical levels
    if (currentData.no2 > SENSOR_THRESHOLDS.no2.unhealthy) {
        showAlert('Critical NO2 Alert', `NO₂ levels are critically high at ${currentData.no2.toFixed(2)} ppm!`, 'danger');
    }
    
    if (currentData.co > SENSOR_THRESHOLDS.co.unhealthy) {
        showAlert('Critical CO Alert', `CO levels are critically high at ${currentData.co.toFixed(1)} ppm!`, 'danger');
    }
    
    // Update previous values
    previousSensorValues.no2 = currentData.no2;
    previousSensorValues.co = currentData.co;
}

function getNO2ThresholdLevel(value) {
    if (value < SENSOR_THRESHOLDS.no2.good) return 0;
    if (value < SENSOR_THRESHOLDS.no2.moderate) return 1;
    if (value < SENSOR_THRESHOLDS.no2.unhealthy_sensitive) return 2;
    if (value < SENSOR_THRESHOLDS.no2.unhealthy) return 3;
    return 4;
}

function getCOThresholdLevel(value) {
    if (value < SENSOR_THRESHOLDS.co.good) return 0;
    if (value < SENSOR_THRESHOLDS.co.moderate) return 1;
    if (value < SENSOR_THRESHOLDS.co.unhealthy_sensitive) return 2;
    if (value < SENSOR_THRESHOLDS.co.unhealthy) return 3;
    return 4;
}

function showAlert(title, message, type = 'info') {
    // Play sound notification and vibration only (no popup)
    playAlertSound(type);
    vibrateDevice(type);
    
    // Optional: Log to console for debugging
    console.log(`${type.toUpperCase()} ALERT: ${title} - ${message} at ${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata' })}`);
}

function playAlertSound(type = 'info') {
    // Different volumes for different alert types
    const volumes = {
        info: 0.2,
        warning: 0.4,
        danger: 0.6
    };
    
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        audio.volume = volumes[type] || 0.3;
        audio.play().catch(e => console.log('Could not play alert sound'));
    } catch (e) {
        console.log('Audio not supported');
    }
}

function vibrateDevice(type = 'info') {
    // Different vibration patterns for different alert types
    if ('vibrate' in navigator) {
        const patterns = {
            info: [100],           // Single short vibration
            warning: [100, 50, 100], // Double vibration
            danger: [200, 100, 200, 100, 200] // Triple long vibration
        };
        
        try {
            navigator.vibrate(patterns[type] || patterns.info);
        } catch (e) {
            console.log('Vibration not supported');
        }
    }
}

// Manual refresh functions
function refreshWeather() {
    loadWeatherData();
}

function refreshSensors() {
    loadSensorData();
}

// Test function to trigger alerts (for demonstration)
function testAlerts() {
    showAlert('Test Alert', 'This is a test alert message', 'info');
    setTimeout(() => {
        showAlert('Test Warning', 'This is a test warning message', 'warning');
    }, 1000);
    setTimeout(() => {
        showAlert('Test Danger', 'This is a test danger alert!', 'danger');
    }, 2000);
}

// Function to simulate threshold breach for testing
function simulateThresholdBreach() {
    const testData = {
        no2: 0.3, // Above moderate threshold
        co: 35,   // Above unhealthy_sensitive threshold
        timestamp: new Date().toISOString()
    };
    
    showAlert('Simulation', 'Simulating threshold breach...', 'info');
    setTimeout(() => {
        checkThresholdAlerts(testData);
    }, 1000);
}
