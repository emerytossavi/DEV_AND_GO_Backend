import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './views/login';
import Register from './views/register';
import Home from './views/Home';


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
        path="*" 
        element={<div>404 - Page non trouvée</div>} 
      />
    </Routes>
  );
}

export default App;