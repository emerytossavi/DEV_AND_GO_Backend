import React, { useState, useEffect } from "react";

const API_KEY = "95b6bd5a73eabdea974fcacf9b0e8593";

const InteractiveWeather = ({ city, refresh_rate = 60000 }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    fetchWeather();
    if (refresh_rate > 0) {
      const interval = setInterval(() => {
        fetchWeather();
      }, refresh_rate);

      return () => clearInterval(interval);
    }
  }, [refresh_rate]);


  return (
  //   throw new Error(`City not found: ${city}.`);
  //  throw new Error(`HTTP Error ${response.status}`);
  <div className="weather-widget-container">
    <button onClick={fetchWeather}>Refresh Now</button>
      <h2 className="weather-title">
        Weather – {city ? city.charAt(0).toUpperCase() + city.slice(1) : "Unknown"}
      </h2>

      {error && (
        <p className="weather-error">{error}</p>
      )}

      {loading && !error && (
        <p className="weather-loading">Loading weather data...</p>
      )}

      {!loading && !error && weatherData && (
        <div className="weather-data-section">
          <h3 className="weather-city-country">
            {weatherData.name}, {weatherData.sys.country}
          </h3>
          <p className="weather-detail">
            Temperature: {Math.round(weatherData.main.temp)}°C (feels like{" "}
            {Math.round(weatherData.main.feels_like)}°C)
          </p>
          <p className="weather-detail weather-condition">
            Condition:{" "}
            <span className="weather-condition-text">
              {weatherData.weather[0].description}
            </span>
            {weatherData.weather[0].icon && (
              <img
                src={`http://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`}
                alt={weatherData.weather[0].description}
                className="weather-icon"
              />
            )}
          </p>
          <p className="weather-detail">Humidity: {weatherData.main.humidity}%</p>
          <p className="weather-detail">Wind: {weatherData.wind.speed} m/s</p>
          <p className="weather-detail">Pressure: {weatherData.main.pressure} hPa</p>
        </div>
      )}

      {!loading && !error && !weatherData && (
        <p className="weather-no-data">No weather data available for {city}.</p>
      )}
    </div>
  );
};

export default InteractiveWeather;