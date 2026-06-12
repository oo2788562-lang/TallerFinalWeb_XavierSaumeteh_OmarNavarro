// ========================================
// WEATHER MODULE - Open-Meteo API
// ========================================

async function getWeatherByCoords(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,windspeed_10m&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        
        const current = data.current_weather;
        
        let humidity = 'No disponible';
        if (data.hourly && data.hourly.relative_humidity_2m) {
            humidity = data.hourly.relative_humidity_2m[0] + '%';
        }
        
        function getWeatherIcon(code) {
            if (code === 0) return 'fa-sun';
            if (code <= 2) return 'fa-cloud-sun';
            if (code === 3) return 'fa-cloud';
            return 'fa-cloud-rain';
        }
        
        function getWeatherDescription(code) {
            if (code === 0) return 'Despejado';
            if (code <= 2) return 'Parcialmente nublado';
            if (code === 3) return 'Nublado';
            return 'Lluvia';
        }
        
        return {
            temperature: Math.round(current.temperature),
            windspeed: current.windspeed,
            humidity: humidity,
            icon: getWeatherIcon(current.weathercode),
            description: getWeatherDescription(current.weathercode)
        };
    } catch (error) {
        console.error('Weather error:', error);
        throw error;
    }
}

window.getWeatherByCoords = getWeatherByCoords;