import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import './Style.css';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    keepMeLogged: false
  });
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      form.append('email', formData.email);
      form.append('password', formData.password);

      const response = await axios.post('/api/login', form);

      if (response.status === 200) {
        console.log(response)
        sessionStorage.setItem('user', JSON.stringify(response.data.user.user))
        sessionStorage.setItem('token', JSON.stringify(response.data.user.token))

        setErrors([]);
        navigate('/dashboard');
      } else {
        const data = response.data;
        if (data.errors && Array.isArray(data.errors)) {
          setErrors(data.errors);
        } else if (data.error) {
          setErrors([data.error]);
        } else if (data.message) {
          setErrors([data.message]);
        } else {
          setErrors(["Une erreur inconnue est survenue."]);
        }
      }
    } catch (error) {
      const errData = error.response?.data;
      if (errData?.errors && Array.isArray(errData.errors)) {
        setErrors(errData.errors);
      } else if (errData?.error) {
        setErrors([errData.error]);
      } else if (errData?.message) {
        setErrors([errData.message]);
      } else {
        setErrors(["Erreur lors de la connexion"]);
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <div className="login-logo">
          <div className="login-logo-icon"></div>
          <span className="">Corp~Dev</span>
        </div>
      </div>

      <div className="login-main-wrapper">
        <div className="login-card">
          <div className="login-form-side">
            <h1>Connexion</h1>

            <div className="register-social-buttons">
              <a href="http://127.0.0.1:5000/login/google" className="register-social-btn">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Se connecter avec Google</span>
              </a>
            </div>

            <div className="login-separator">
              <div className="login-separator-line"><div></div></div>
              <div className="login-separator-text">
                <span>ou se connecter avec votre e-mail</span>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="login-errors">
                <ul>
                  {errors.map((err, i) => (
                    <li key={i} style={{ color: 'red', marginBottom: '0.5rem' }}>
                      {err}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <input
                type="email"
                name="email"
                placeholder="Adresse e-mail"
                value={formData.email}
                onChange={handleInputChange}
                className="login-input"
              />

              <div className="login-password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Mot de passe"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="login-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="login-password-toggle"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="login-options">
                <div className="login-keep-logged">
                  <input
                    type="checkbox"
                    name="keepMeLogged"
                    checked={formData.keepMeLogged}
                    onChange={handleInputChange}
                    className="login-checkbox"
                  />
                  <label>Rester connecté</label>
                </div>
                <Link to="/forgot-password" className="login-forgot-password hover:underline">
                  Mot de passe oublié
                </Link>
              </div>

              <button type="submit" className="login-submit-button">
                Se connecter
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="login-signup-link">
              Vous n'avez pas encore de compte ?{' '}
              <Link to="/register">Créer un compte</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
