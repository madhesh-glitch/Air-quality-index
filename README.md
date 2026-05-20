# Chennai Weather & Air Quality Monitor

A real-time web application that displays weather information and air quality sensor data for Chennai, India.

## Features

- **Real-time Chennai Clock**: Displays current time and date in Chennai timezone (Asia/Kolkata)
- **Weather Information**: Shows temperature, humidity, wind speed, pressure, and visibility
- **Air Quality Monitoring**: Live readings from Fermion MEMS sensors
  - NO₂ (Nitrogen Dioxide) sensor in ppm
  - CO₂ (Carbon Dioxide) sensor in ppm
- **Responsive Design**: Modern UI with Tailwind CSS, works on all devices
- **Auto-refresh**: Weather updates every 10 minutes, sensor data every 30 seconds
- **Air Quality Index**: Calculated AQI with visual indicators

## File Structure

```
Air quality index/
├── index.html          # Main HTML file with responsive layout
├── script.js           # JavaScript functionality for data handling
└── README.md           # This documentation file
```

## How to Use

1. Open `index.html` in a web browser
2. The application will automatically:
   - Display current Chennai time
   - Load weather data (simulated for demo)
   - Show live sensor readings from Fermion MEMS sensors
3. Use the refresh buttons to manually update data

## Sensor Data

The application simulates realistic sensor readings:

### NO₂ Sensor
- **Range**: 0-5 ppm
- **Update Rate**: 30 seconds
- **Status Levels**: Good, Moderate, Unhealthy for Sensitive, Unhealthy

### CO₂ Sensor  
- **Range**: 400-1000 ppm
- **Update Rate**: 30 seconds
- **Status Levels**: Excellent, Good, Acceptable, Poor

## Weather Integration

Currently uses simulated weather data for demonstration. To integrate with real weather API:

1. Replace `YOUR_API_KEY` in `script.js` with your OpenWeatherMap API key
2. Uncomment the actual API call and remove the mock data

## Technical Details

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS via CDN
- **Icons**: Font Awesome
- **Timezone**: Asia/Kolkata (Chennai)
- **Coordinates**: 13.0827°N, 80.2707°E (Chennai)

## Browser Compatibility

- Chrome/Chromium 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Customization

To modify sensor ranges or update intervals, edit the corresponding functions in `script.js`:

- `generateNO2Reading()` - Adjust NO₂ simulation parameters
- `generateCO2Reading()` - Adjust CO₂ simulation parameters  
- `setInterval()` calls - Modify update frequencies

## Future Enhancements

- Integration with real weather APIs
- Connection to actual Fermion MEMS sensor hardware
- Historical data visualization
- Alert system for poor air quality
- Export functionality for sensor data
