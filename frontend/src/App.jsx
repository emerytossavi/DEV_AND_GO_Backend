import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './views/login';
import Register from './views/register';
import Home from './views/Home';
import Dashboard from './views/Dashboard';
import Profile from './views/Profile';
import GoogleSearch from './widgets/GoogleSearch/GoogleSearch';
import FollowersInstagram from './widgets/FollowersInstagram/FollowersInstagram';
import InteractiveWeather from './widgets/Météo/Météo';
import EmailVerification from './views/emails/EmailVerification';
import ForgotPassword from './views/forgotPassword';
import ResetPassword from './views/emails/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import FreeRoute from './components/FreeRoute';

function App() {
  return (
    <Routes>

      <Route
        path="/login"
        element={
          <FreeRoute>
            <Login />
          </FreeRoute>
        }
      />

      <Route
        path="/register"
        element={
          <FreeRoute>
            <Register />
          </FreeRoute>
      }
      />

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={<Profile />}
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
        path="*"
        element={<div>404 - Page not found</div>}
      />

    </Routes>

  );
}

export default App;
