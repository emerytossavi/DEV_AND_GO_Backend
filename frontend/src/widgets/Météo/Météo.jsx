import React, { useState, useEffect } from 'react';
import SidebarComponent from '../../views/SidebarComponent';
import '../../views/Style.css'

const API_KEY = '95b6bd5a73eabdea974fcacf9b0e8593'; 

export const InteractiveWeather = () => {
  const [city, setCity] = useState('');
  const [queryCity, setQueryCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!queryCity) return;

    const fetchWeather = async () => {
      setLoading(true); 
      setError(null);
      setWeatherData(null);

      const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${queryCity}&units=metric&appid=${API_KEY}`;

      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`Ville non trouvée : ${queryCity}. Veuillez vérifier l'orthographe.`);
          }
          if (response.status === 401) {
            throw new Error("Clé API invalide ou expirée. Veuillez vérifier votre clé OpenWeatherMap.");
          }
          throw new Error(`Erreur HTTP! Statut: ${response.status}`);
        }

        const data = await response.json();
        setWeatherData(data); 
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [queryCity]);

  const handleCityChange = (e) => {
    setCity(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) { 
      setQueryCity(city.trim());
    }
  };

  return (
    <div className="weather-container">
      <SidebarComponent/>
      <div className="weather-content">
        <div className="weather-box">
          <h2>Quelle est la météo ?</h2>
          
          <form onSubmit={handleSubmit} className="weather-form">
            <input
              type="text"
              value={city}
              onChange={handleCityChange}
              placeholder="Entrez le nom d'une ville (ex: Londres)"
            />
            <button 
              type="submit" 
              disabled={loading}
              className="weather-button"
            >
              {loading ? 'Recherche...' : 'Rechercher la météo'}
            </button>
          </form>

          {error && (
            <p className="weather-error">{error}</p>
          )}

          {loading && !error && (
            <p className="weather-loading">Chargement des données météo...</p>
          )}

          {weatherData && !loading && !error && (
            <div className="weather-result-box">
              <h3>Météo actuelle à {weatherData.name}, {weatherData.sys.country}</h3>
              <p>
                Température : {Math.round(weatherData.main.temp)}°C (ressentie : {Math.round(weatherData.main.feels_like)}°C)
              </p>
              <p>
                Conditions : {weatherData.weather[0].description.charAt(0).toUpperCase() + weatherData.weather[0].description.slice(1)}
                {weatherData.weather[0].icon && (
                  <img 
                    src={`http://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`} 
                    alt={weatherData.weather[0].description} 
                    className="weather-icon"
                  />
                )}
              </p>
              <p>Humidité : {weatherData.main.humidity}%</p>
              <p>Vent : {weatherData.wind.speed} m/s</p>
              <p>Pression : {weatherData.main.pressure} hPa</p>
            </div>
          )}
          
          {!weatherData && !loading && !error && queryCity && (
            <p>Entrez une ville et cliquez sur "Rechercher la météo" pour voir les informations.</p>
          )}
          {!queryCity && (
            <p>Entrez une ville pour obtenir ses informations météorologiques.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveWeather;