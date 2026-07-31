// Weather Integration Utility

/**
 * Fetches current weather & 5-day forecast for a trail coordinate.
 * Falls back to a physics-based elevation model if no OpenWeatherMap API key is provided.
 * 
 * @param {Object} trail - Trail data object
 * @param {string} apiKey - Optional OpenWeatherMap API key
 * @returns {Promise<Object>} Weather info
 */
export async function getTrailWeather(trail, apiKey = "") {
  if (apiKey) {
    try {
      const { lat, lng } = trail.coordinates;
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&units=metric&appid=${apiKey}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        const current = data.list[0];
        
        // Group forecasts by day
        const dailyForecasts = [];
        const seenDays = new Set();
        
        for (const item of data.list) {
          const date = new Date(item.dt * 1000);
          const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
          if (!seenDays.has(dayName) && dailyForecasts.length < 5) {
            seenDays.add(dayName);
            dailyForecasts.push({
              day: dailyForecasts.length === 0 ? "Today" : dayName,
              temp: Math.round(item.main.temp),
              condition: item.weather[0].main,
              description: item.weather[0].description
            });
          }
        }

        return {
          temp: Math.round(current.main.temp),
          condition: current.weather[0].main,
          description: current.weather[0].description,
          humidity: current.main.humidity,
          windSpeed: Math.round(current.wind.speed * 3.6), // conversion m/s to km/h
          forecast: dailyForecasts,
          isRealData: true
        };
      }
    } catch (e) {
      console.warn("OpenWeatherMap fetch failed, falling back to dynamic mock model.", e);
    }
  }

  // Physics-based Elevation Microclimate Model (Fallback)
  return new Promise((resolve) => {
    setTimeout(() => {
      const month = new Date().getMonth(); // 0-11
      const isPeakSummer = month >= 5 && month <= 8; // June - Sept
      
      // Base temperature in Srinagar (approx 1600m altitude)
      const baseTemp = isPeakSummer ? 26 : 14; 
      
      // Lapse rate: temperature drops by ~6.5 degrees Celsius per 1000 meters elevation gain
      const altitudeDifferenceKm = (trail.max_altitude_m - 1600) / 1000;
      const calculatedTemp = Math.round(baseTemp - (altitudeDifferenceKm * 6.5));

      // Determine typical wind and humidity based on high-altitude parameters
      const windSpeed = trail.max_altitude_m > 3800 ? 28 : 12; // High altitude ridges are windy
      const humidity = isPeakSummer ? 55 : 65;

      // Predictable weather cycles for the trek
      const weatherConditions = ["Sunny", "Partly Cloudy", "Passing Rain", "Clear", "Overcast"];
      
      // Shift weather condition if altitude is very high
      let currentCondition = "Sunny";
      if (trail.max_altitude_m > 4000) {
        currentCondition = Math.random() > 0.5 ? "Clear" : "Windy & Cold";
      } else if (Math.random() > 0.7) {
        currentCondition = "Partly Cloudy";
      }

      const forecast = [
        { day: "Today", temp: calculatedTemp, condition: currentCondition },
        { day: "Tomorrow", temp: calculatedTemp - 1, condition: "Sunny" },
        { day: "Day 3", temp: calculatedTemp - 3, condition: "Passing Rain" },
        { day: "Day 4", temp: calculatedTemp - 2, condition: "Overcast" },
        { day: "Day 5", temp: calculatedTemp, condition: "Clear" }
      ];

      resolve({
        temp: calculatedTemp,
        condition: currentCondition,
        description: currentCondition.toLowerCase(),
        humidity,
        windSpeed,
        forecast,
        isRealData: false
      });
    }, 100);
  });
}
