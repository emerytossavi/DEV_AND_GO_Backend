import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import '../Style.css';

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const success = searchParams.get('success') === 'true';
  const message = searchParams.get('message');
  const navigate = useNavigate();

  return (
    <div className="verification-container">
      <div className="verification-card">
        <h1 className="verification-title">
          {success ? "Vérification réussie" : "Échec de la vérification"}
        </h1>

        {message && (
          <p className="verification-message" style={{ color: success ? 'green' : 'red' }}>
            {message}
          </p>
        )}

        <button
          onClick={() => navigate('/login')}
          className="verification-button"
        >
          Accéder à la connexion
        </button>
      </div>
    </div>
  );
}
