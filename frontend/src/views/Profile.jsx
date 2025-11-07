import React, { useEffect, useState } from "react";
import axios from "axios";
import { LogOut } from "lucide-react";
import "./Style.css";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/me", {
                    withCredentials: true,
                });
                setUser(res.data.user);
            } catch (err) {
                setError("Impossible de charger les informations utilisateur");
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleLogout = async () => {
        try {
            await axios.post("http://localhost:5000/logout", {}, { withCredentials: true });
            window.location.href = "/login";
        } catch (err) {
            console.error("Erreur lors de la déconnexion :", err);
        }
    };

    if (loading) {
        return <div className="profile-loading">Chargement...</div>;
    }

    if (error) {
        return <div className="profile-error">{error}</div>;
    }

    if (!user) {
        return <div className="profile-no-user">Aucun utilisateur connecté.</div>;
    }

    return (
        <div className="profile-container">
            <header className="profile-header">
                <h1>Profil de {user.username || user.email}</h1>
                <button onClick={handleLogout} className="logout-button">
                    <LogOut size={18} /> Déconnexion
                </button>
            </header>

            <section className="profile-info">
                <ul>
                    <li><strong>Nom d'utilisateur :</strong> {user.username}</li>
                    <li><strong>Email :</strong> {user.email}</li>
                </ul>
            </section>
        </div>
    );
}
