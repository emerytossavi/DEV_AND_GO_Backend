import React, { PureComponent } from 'react';
import { User, Search, Loader2, AlertTriangle, Instagram } from 'lucide-react';
import SidebarComponent from '../../views/SidebarComponent'; 

const BASE_API_URL = 'https://instagram-social-api.p.rapidapi.com/v1/followers?username_or_id_or_url=';
const RAPIDAPI_HEADERS = {
    'X-RapidAPI-Key': '25a40137d9msh31bffdc04dd9a97p16dde1jsn2309ce4a79ff', 
    'X-RapidAPI-Host': 'instagram-social-api.p.rapidapi.com'
};

export class FollowersInstagram extends PureComponent {
    
    constructor(props) {
        super(props);
        this.state = {
            data: null,
            loading: false,
            error: null,
            responseBody: null,
            username: '', 
            lastSearchedUsername: '', 
        };
    }

    /**
     * @param {Event} e 
     */
    handleSearch = async (e) => {
        e.preventDefault();
        
        const { username } = this.state;
        const cleanUsername = username.trim();

        if (!cleanUsername) {
            this.setState({ error: "Veuillez entrer un nom d'utilisateur Instagram." });
            return;
        }

        this.setState({
            loading: true,
            data: null,
            error: null,
            responseBody: null,
            lastSearchedUsername: cleanUsername,
        });

        try {
            const API_URL = `${BASE_API_URL}${encodeURIComponent(cleanUsername)}`;

            const response = await fetch(API_URL, {
                method: 'GET',
                headers: RAPIDAPI_HEADERS,
            });
            
            const responseText = await response.text();
            
            if (!response.ok) {
                try {
                    const errorJson = JSON.parse(responseText);
                    this.setState({ responseBody: errorJson });
                    throw new Error(`Erreur HTTP: ${response.status} - ${errorJson.message || 'API a rejeté la requête'}`);
                } catch {
                    this.setState({ responseBody: responseText });
                    throw new Error(`Erreur HTTP: ${response.status} - ${responseText.substring(0, 50)}...`);
                }
            }

            const result = JSON.parse(responseText);
            this.setState({ data: result, responseBody: null });

        } catch (err) {
            console.error("Échec du fetch de l'API RapidAPI:", err);
            this.setState({ error: err.message });
        } finally {
            this.setState({ loading: false });
        }
    };


    render() {
        const { loading, error, responseBody, username, data, lastSearchedUsername } = this.state;
        
        const errorContent = error && (
            <div className="error-alert">
                <strong className="error-icon-group">
                     <AlertTriangle className="icon-small error-icon" /> Erreur : </strong>
                <span className="error-message">{error}</span>
                {responseBody && (
                    <div className="response-details">
                        Réponse du Serveur (Détails) :<pre className="response-pre">{typeof responseBody === 'string' ? responseBody.substring(0, 300) + '...' : JSON.stringify(responseBody, null, 2)}</pre>
                    </div>
                )}
            </div>
        );

        let mainContent = null;

        if (loading) {
            mainContent = (
                <div className="loading-message">
                    <Loader2 className="spinner icon-large" />
                    Chargement des abonnés pour @{lastSearchedUsername}...
                </div>
            );
        } else if (data && data.data && data.data.items) {
            const followers = data.data.items;
            mainContent = (
                <div className="results-container">
                    <h2 className="followers-title">
                        <User className="icon-small followers-icon" />
                        Abonnés de @{lastSearchedUsername} ({followers.length})
                    </h2>
                    <ul className="followers-list">
                        {followers.map((follower) => (
                            <li 
                                key={follower.id} 
                                className="follower-item"
                            >
                                <span className="follower-name-group">
                                    <Instagram className="icon-xs pink-icon" />
                                    {follower.full_name || `(ID: ${follower.id.substring(0, 8)}...)`}
                                </span>
                                <span className={`status-tag ${
                                    follower.is_private ? 'status-private' : 'status-public'
                                }`}>
                                    {follower.is_private ? 'Compte Privé' : 'Compte Public'}
                                </span>
                            </li>
                        ))}
                    </ul>
                    {data.pagination_token && (
                        <p className="pagination-note">
                            Token de pagination disponible: {data.pagination_token.substring(0, 40)}...
                        </p>
                    )}
                </div>
            );
        } else if (data && !loading) {
            mainContent = (
                <div className="warning-alert">
                    <div className="alert-content-wrapper">
                        <div className="alert-icon-wrapper">
                            <AlertTriangle className="icon-small warning-icon" />
                        </div>
                        <div className="alert-text-wrapper">
                            <p className="warning-text">
                                Le compte @{lastSearchedUsername} n'a pas retourné de liste d'abonnés. Cela peut être dû à un compte privé, une erreur dans le nom d'utilisateur ou un problème d'accès de l'API.
                            </p>
                        </div>
                    </div>
                </div>
            );
        } else if (!loading && !error && !data) {
             mainContent = (
                <div className="initial-message">
                    Commencez par entrer un nom d'utilisateur ci-dessus pour lancer la recherche.
                </div>
            );
        }

        return (
            <div className="app-layout-container">
                
                <SidebarComponent/>
                <div className="content-wrapper">
                    <div className="main-card">
                        
                        <header className="app-header">
                            <h1 className="header-title">
                                Recherche d'Abonnés Instagram
                            </h1>
                        </header>

                        <form onSubmit={this.handleSearch} className="searchform">
                            <div className="inputgroup">
                                <input
                                    type="text"
                                    placeholder="Entrez le nom d'utilisateur Instagram (ex: mrbeast)"
                                    value={username}
                                    onChange={(e) => this.setState({ username: e.target.value })}
                                    className="input-field"
                                    disabled={loading}
                                />
                            </div>
                            <button
                                type="submit"
                                className="search-button"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="spinner icon-small" />
                                ) : (
                                    <Search className="icon-small" />
                                )}
                                {loading ? 'Recherche...' : 'Rechercher'}
                            </button>
                        </form>
                        
                        {errorContent}

                        {!error && mainContent}

                    </div>
                </div>
            </div>
        );
    }
}

export default FollowersInstagram;