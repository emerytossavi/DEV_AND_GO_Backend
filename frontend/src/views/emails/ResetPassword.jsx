import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../Style.css';

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        if (newPassword !== confirmPassword) {
            setError("Les mots de passe ne correspondent pas.");
            setLoading(false);
            return;
        }

        try {
            const form = new FormData();
            form.append('token', token);
            form.append('new_password', newPassword);
            form.append('confirm_password', confirmPassword);

            const response = await axios.post('/api/reset/token', form);
            if (response.data.message) {
                setMessage("Mot de passe réinitialisé avec succès. Redirection vers la connexion...");
                setTimeout(() => navigate('/login'), 3000);
            } else {
                setError(response.data.error || "Une erreur est survenue.");
            }
        } catch (err) {
            const errData = err.response?.data;
            setError(errData?.error || "Erreur lors de la réinitialisation.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-container">
            <div className="reset-card">
                <h1>Définir un nouveau mot de passe</h1>
                <form onSubmit={handleSubmit} className="reset-form">
                    <input
                        type="password"
                        placeholder="Nouveau mot de passe"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="reset-input"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Confirmer le mot de passe"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="reset-input"
                        required
                    />
                    <button type="submit" className="reset-button" disabled={loading}>
                        {loading ? "Envoi en cours..." : "Réinitialiser le mot de passe"}
                    </button>
                </form>
                {message && <p style={{ color: 'green', marginTop: '1rem' }}>{message}</p>}
                {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
            </div>
        </div>
    );
}
