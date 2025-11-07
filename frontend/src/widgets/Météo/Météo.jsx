import React, { useState, useEffect } from "react";

const API_KEY = "95b6bd5a73eabdea974fcacf9b0e8593";

const InteractiveWeather = ({ city, refresh_rate = 600000 }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);

    const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        if (response.status === 404)
          throw new Error(`City not found: ${city}.`);
        if (response.status === 401)
          throw new Error("Invalid API key.");
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();
      setWeatherData(data);
      console.log(`Weather updated at ${new Date().toLocaleTimeString()}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [city, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => {
        setRefreshTrigger((t) => t + 1);
        console.log("Component refreshed");
      }, refresh_rate);

      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="w-full max-w-md bg-[#141423] text-white rounded-2xl shadow-lg p-6 transition-all duration-500">
      <h2 className="text-2xl font-bold mb-4 text-orange-400">
        Weather – {city ? city.charAt(0).toUpperCase() + city.slice(1) : "Unknown"}
      </h2>

      {error && (
        <p className="text-red-400 bg-red-950/30 p-2 rounded mb-3">{error}</p>
      )}

      {loading && !error && (
        <p className="text-yellow-400 mb-3">Loading weather data...</p>
      )}

      {!loading && !error && weatherData && (
        <div className="space-y-2 animate-fade-in">
          <h3 className="text-xl font-semibold">
            {weatherData.name}, {weatherData.sys.country}
          </h3>
          <p className="text-gray-300">
            Temperature: {Math.round(weatherData.main.temp)}°C (feels like{" "}
            {Math.round(weatherData.main.feels_like)}°C)
          </p>
          <p className="text-gray-300 flex items-center gap-2">
            Condition:{" "}
            <span className="capitalize">
              {weatherData.weather[0].description}
            </span>
            {weatherData.weather[0].icon && (
              <img
                src={`http://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`}
                alt={weatherData.weather[0].description}
                className="w-8 h-8 inline-block"
              />
            )}
          </p>
          <p className="text-gray-300">Humidity: {weatherData.main.humidity}%</p>
          <p className="text-gray-300">Wind: {weatherData.wind.speed} m/s</p>
          <p className="text-gray-300">Pressure: {weatherData.main.pressure} hPa</p>
        </div>
      )}

      {!loading && !error && !weatherData && (
        <p className="text-gray-400">No weather data available for {city}.</p>
      )}
    </div>
  );
};

export default InteractiveWeather;
