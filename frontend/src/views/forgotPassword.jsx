import React, { useState } from 'react';
import axios from 'axios';
import './Style.css';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const form = new FormData();
            form.append('email', email);
            const response = await axios.post('/api/reset-password-request', form);
            if (response.data.message) {
                setMessage(response.data.message);
            } else {
                setError(response.data.error || "Une erreur est survenue.");
            }
        } catch (err) {
            const errData = err.response?.data;
            setError(errData?.error || "Erreur lors de l'envoi.");
        }
    };

    return (
        <div className="forgot-container">
            <div className="forgot-card">
                <h1>Réinitialiser le mot de passe</h1>
                <form onSubmit={handleSubmit} className="forgot-form">
                    <input
                        type="email"
                        placeholder="Adresse e-mail"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="forgot-input"
                        required
                    />
                    <button type="submit" className="forgot-button">
                        Envoyer le lien de réinitialisation
                    </button>
                </form>
                {message && <p style={{ color: 'green', marginTop: '1rem' }}>{message}</p>}
                {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
            </div>
        </div>
    );
}
