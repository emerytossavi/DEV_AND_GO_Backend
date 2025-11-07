import React, { useState, useEffect } from "react";
import '../../views/Style.css'

const API_KEY = "95b6bd5a73eabdea974fcacf9b0e8593";

const CityForecast = ({ city, units = "metric", refresh_rate = 600000 }) => {
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchForecast = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${units}&appid=${API_KEY}`
      );
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      const json = await res.json();
      setForecast(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [city, units, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="forecast-widget-container">
      <h2 className="forecast-title">
        5-Day Forecast – {city}
      </h2>

      {error && <p className="forecast-error">{error}</p>}
      {loading && <p className="forecast-loading">Loading forecast...</p>}

      {!loading && forecast && (
        <div className="forecast-list-wrapper">
          {forecast.list.slice(0, 5).map((f, i) => (
            <div key={i} className="forecast-item">
              <span className="forecast-date">{new Date(f.dt_txt).toLocaleDateString()}</span>
              <span className="forecast-temp">{Math.round(f.main.temp)}°C</span>
              <span className="forecast-condition">{f.weather[0].description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CityForecast;