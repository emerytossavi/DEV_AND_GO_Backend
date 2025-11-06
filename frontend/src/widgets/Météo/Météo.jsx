import React, { useState, useEffect } from 'react';

const API_KEY = '95b6bd5a73eabdea974fcacf9b0e8593'; 

export const InteractiveWeather = () => {
  const [city, setCity] = useState('');
  const [queryCity, setQueryCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!queryCity) return;

    // if (API_KEY === '24a8737a3851b1a6032e6ddf7fc2a9a9') {
    //     setError("Veuillez remplacer 'VOTRE_CLÉ_API_OPENWEATHERMAP' par votre clé API OpenWeatherMap valide.");
    //     setLoading(false);
    //     setWeatherData(null);
    //     return;
    // }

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
    <div style={{ padding: '20px', maxWidth: '500px', margin: '30px auto', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2>☀️ Quelle est la météo ?</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          value={city}
          onChange={handleCityChange}
          placeholder="Entrez le nom d'une ville (ex: Londres)"
          style={{ flexGrow: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {loading ? 'Recherche...' : 'Rechercher la météo'}
        </button>
      </form>

      {error && (
        <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>
      )}

      {loading && !error && (
        <p>Chargement des données météo...</p>
      )}

      {weatherData && !loading && !error && (
        <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
          <h3>Météo actuelle à {weatherData.name}, {weatherData.sys.country}</h3>
          <p>
            🌡️ Température : {Math.round(weatherData.main.temp)}°C (ressentie : {Math.round(weatherData.main.feels_like)}°C)
          </p>
          <p>
            ☁️ Conditions : {weatherData.weather[0].description.charAt(0).toUpperCase() + weatherData.weather[0].description.slice(1)}
            {weatherData.weather[0].icon && (
              <img 
                src={`http://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`} 
                alt={weatherData.weather[0].description} 
                style={{ verticalAlign: 'middle', marginLeft: '5px' }} 
              />
            )}
          </p>
          <p>💧 Humidité : {weatherData.main.humidity}%</p>
          <p>💨 Vent : {weatherData.wind.speed} m/s</p>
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
  );
};

export default InteractiveWeather;