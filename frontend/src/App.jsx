import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './views/login';
import Register from './views/register';
import Home from './views/Home';
import Dashboard from './views/Dashboard';
import GoogleSearch from './widgets/GoogleSearch/GoogleSearch';
import FollowersInstagram from './widgets/FollowersInstagram/FollowersInstagram';
import InteractiveWeather from './widgets/Météo/Météo';
import DashboardComponent from './views/InstanciationTest';


function App() {
  return (
    <Routes>

      <Route 
        path="/login" 
        element={<Login />} 
      />
      
      <Route 
        path="/register" 
        element={<Register />} 
      />

      <Route 
        path="/" 
        element={<Home />} 
      />

      <Route 
        path="/dashboard" 
        element={<Dashboard />} 
      />

      <Route 
        path="/GoogleSearch" 
        element={<GoogleSearch />} 
      />

      <Route 
        path="/FollowersInstagram" 
        element={<FollowersInstagram />} 
      />

      <Route 
        path="/Météo" 
        element={<InteractiveWeather />} 
      />

      <Route
        path='/instanciate'
        element = {<DashboardComponent/>}
      />

      <Route 
        path="*" 
        element={<div>404 - Page non trouvée</div>} 
      />
    </Routes>
  );
}

export default App;