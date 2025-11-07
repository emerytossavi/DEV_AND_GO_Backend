import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './views/login';
import Register from './views/register';
import Home from './views/Home';
import Dashboard from './views/Dashboard';
import GoogleSearch from './widgets/GoogleSearch/GoogleSearch';
import FollowersInstagram from './widgets/FollowersInstagram/FollowersInstagram';
import InteractiveWeather from './widgets/Météo/Météo';
import EmailVerification from './views/emails/EmailVerification';
import ForgotPassword from './views/forgotPassword';
import ResetPassword from './views/emails/ResetPassword';
import DashboardComponent from './views/InstanciationTest';
import SubredditLatest from './widgets/Reddit/SubredditLatest';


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
        path="/email-verification"
        element={<EmailVerification />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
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