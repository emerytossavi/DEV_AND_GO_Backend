import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import './Style.css';
import axios from 'axios';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreedToTerms: false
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

  const handleSubmit = async () => {
    try {
      const form = new FormData();
      form.append('username', formData.name);
      form.append('email', formData.email);
      form.append('password', formData.password);
      form.append('confirm_password', formData.confirmPassword);

      const response = await axios.post('/api/register', form);

      if (response.status === 201) {
        setErrors([]);
        navigate('/login', {
          state: { successMessage: "Inscription réussie, veuillez vous connecter." }
        });
      } else {
        const data = response.data;
        if (data.errors && Array.isArray(data.errors)) {
          setErrors(data.errors);
        } else if (data.error) {
          setErrors([data.error]);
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
      } else {
        setErrors(["Erreur lors de l'inscription"]);
      }
    }
  };

  return (
    <div className="register-container">
      <div className="register-header">
        <div className="register-logo">
          <div className="register-logo-icon"></div>
          <span className="register-logo-text">Corp~Dev</span>
        </div>
      </div>

      <div className="register-main">
        <div className="register-form-side">
          <div className="register-form-container">
            <h1 className="register-title">Créer un compte</h1>

            <div className="register-social-buttons">
              <a href="http://127.0.0.1:5000/login/google" className="register-social-btn">
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  {/* Icône Google */}
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>Créer un compte avec Google</span>
              </a>
            </div>

            <div className="register-divider">
              <div className="register-divider-line"><div></div></div>
              <div className="register-divider-text">
                <span>ou créer un compte avec votre e-mail</span>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="register-errors">
                <ul>
                  {errors.map((err, i) => (
                    <li key={i} style={{ color: 'red', marginBottom: '0.5rem' }}>
                      {err}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="register-form">
              <input
                type="text"
                name="name"
                placeholder="Nom d'utilisateur"
                value={formData.name}
                onChange={handleInputChange}
                className="register-input"
              />

              <input
                type="email"
                name="email"
                placeholder="Adresse e-mail"
                value={formData.email}
                onChange={handleInputChange}
                className="register-input"
              />

              <div className="register-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Mot de passe"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="register-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="register-input-icon"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="register-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirmer le mot de passe"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="register-input"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="register-input-icon"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="register-terms">
                <input
                  type="checkbox"
                  name="agreedToTerms"
                  checked={formData.agreedToTerms}
                  onChange={handleInputChange}
                  className="register-checkbox"
                />
                <label>
                  J'ai lu et j'accepte la{' '}
                  <span className="register-terms-link">politique de confidentialité</span>
                  {' '}et les{' '}
                  <span className="register-terms-link">conditions d'utilisation</span>.
                </label>
              </div>

              <button
                onClick={handleSubmit}
                className="register-submit"
              >
                S'inscrire
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>

              <p className="register-signup-link">
                Vous avez déjà un compte ?{' '}
                <Link to="/login">Se connecter</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
