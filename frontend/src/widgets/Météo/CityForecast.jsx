import React, { useState, useEffect } from "react";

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
    <div className="w-full max-w-md bg-[#141423] text-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-orange-400">
        5-Day Forecast – {city}
      </h2>

      {error && <p className="text-red-400">{error}</p>}
      {loading && <p className="text-yellow-400">Loading forecast...</p>}

      {!loading && forecast && (
        <div className="space-y-3">
          {forecast.list.slice(0, 5).map((f, i) => (
            <div key={i} className="flex justify-between bg-[#1e1e2d] p-2 rounded">
              <span>{new Date(f.dt_txt).toLocaleDateString()}</span>
              <span>{Math.round(f.main.temp)}°C</span>
              <span className="capitalize">{f.weather[0].description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CityForecast;
