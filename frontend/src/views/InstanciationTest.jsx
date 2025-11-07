import React, { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { AlertTriangle, Loader, Home } from "lucide-react";
import SidebarComponent from "./SidebarComponent";

const API_BASE_URL = "http://127.0.0.1:5000";
const WIDGETS_POST_URL = `${API_BASE_URL}/dashboard/widgets`;
// ENDPOINT pour vérifier l'état de la session et obtenir l'ID utilisateur
//const USER_ME_URL = `${API_BASE_URL}/api/me`; 

export default function DashboardComponent() {
  // Remplacé par null pour être initialisé de manière dynamique
  const [userId, setUserId] = useState(null); 
  const [activeWidgets, setActiveWidgets] = useState([]);
  const [loading, setLoading] = useState(true); // Mis à true pendant le chargement initial (fetch user)
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);


  // --- ÉTAPE 1: RÉCUPÉRATION DE L'UTILISATEUR CONNECTÉ ---
  useEffect(() => {
    // Fonction asynchrone pour vérifier la session Flask
    const fetchMe = async () => {
        setLoading(true);
        try {
            // withCredentials: true est CRUCIAL pour envoyer le cookie de session
            //const res = await axios.get(USER_ME_URL, { withCredentials: true });
            
            // Si Flask renvoie l'ID de l'utilisateur (ex: { id: 1, email: "..." })
            if (res.data && res.data.id) {
                setUserId(res.data.id);
                console.log(`✅ Session active. UserId récupéré: ${res.data.id}`);
            } else {
                // Si la requête est un succès 200 mais ne contient pas l'ID
                throw new Error("ID utilisateur non trouvé dans la réponse.");
            }
        } catch (e) {
            const status = e.response?.status;
            if (status === 401 || status === 403) {
                // C'est normal si l'utilisateur n'est pas loggé
                setError("Veuillez vous connecter pour accéder au tableau de bord.");
                setUserId(null); 
                console.log("⚠️ Utilisateur non authentifié (401/403).");
            } else {
                setError("Erreur de connexion au serveur d'authentification.");
                console.error("Erreur inconnue lors du fetch /api/me:", e);
            }
        } finally {
            setLoading(false);
            setIsAuthReady(true);
        }
    };

    fetchMe();
  }, []); // Se lance une seule fois au montage


  // --- ÉTAPE 2: LOGIQUE D'INSTANCIATION (Maintenant elle dépend du userId dynamique) ---
  const instantiateWidget = useCallback(async (widgetData) => {
    
    if (!userId) {
        setError("Authentification requise pour instancier un widget.");
        return;
    }
    
    setError(null);
    setSuccessMessage(null);
    // Gestion du chargement pour l'instanciation (séparée du chargement initial)
    const INSTANTIATE_LOADING_KEY = 'instantiate'; 
    setLoading(prev => ({...prev, [INSTANTIATE_LOADING_KEY]: true}));

    const payload = {
        user_id: userId, // <<< UTILISATION DE L'ID DYNAMIQUE RÉCUPÉRÉ
        widget_id: widgetData.widget_id,
        config: widgetData.config,
    };
    
    console.log("-> Tentative de POST vers l'API. Payload:", payload); 

    try {
        const res = await axios.post(WIDGETS_POST_URL, payload, {
            withCredentials: true
        });
        
        console.log("-> 201 Succès! Widget instancié. Réponse:", res.data);

        const newInstance = {
            ...res.data.widget_instance,
            widget_name: widgetData.widgetName,
            service_name: widgetData.serviceName,
        };
        setActiveWidgets(prev => [...prev, newInstance]);
        setSuccessMessage(`Widget "${widgetData.widgetName}" instancié avec succès!`);

    } catch (e) {
        const status = e.response?.status || 'Network Error';
        console.error("-> 4xx/5xx Erreur API capturée. Statut:", status, "Détails:", e.response?.data || e.message);
        
        let errorMsg = e.response?.data?.error || e.message;
        if (status === 401 || status === 403) {
             errorMsg = "Authentification échouée (401/403). Veuillez vous reconnecter.";
        }
        
        setError(`Échec de l'instanciation de ${widgetData.widgetName}. Cause: ${errorMsg}.`);
        
    } finally {
        setLoading(prev => ({...prev, [INSTANTIATE_LOADING_KEY]: false}));
        setTimeout(() => {
            setSuccessMessage(null);
            setError(null);
        }, 5000); 
    }
  }, [userId]);


  // Styles intégrés
  const styles = {
    // Note: Ces styles sont essentiels pour l'affichage responsive et esthétique
    global: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
        * { box-sizing: border-box; font-family: 'Inter', sans-serif; }
        .flex-container { display: flex; min-height: 100vh; background-color: #f3f4f6; }
        .sidebar { border-right: 1px solid #1f2937; box-shadow: 2px 0 5px rgba(0, 0, 0, 0.5); }
        .login-logo-icon { box-shadow: 0 0 10px rgba(192, 38, 211, 0.5); }
        .hover\\:bg-fuchsia-700:hover { background-color: #701a75; }
        .main-content { flex-grow: 1; padding: 2rem; }
        .dashboard-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
            gap: 1.5rem; 
            margin-top: 1rem;
        }
        .widget-box { 
            background: white; 
            padding: 1rem; 
            border-radius: 0.75rem; 
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
            border-left: 5px solid #a21caf; 
            word-wrap: break-word; 
        }
        .status-message { padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; }
        .status-success { background-color: #d1fae5; color: #065f46; border: 1px solid #34d399; }
        .status-error { background-color: #fee2e2; color: #991b1b; border: 1px solid #f87171; }
        .status-loading { background-color: #eff6ff; color: #1d4ed8; }
        .status-loading .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    `,
  };


  if (loading) {
      return (
          <div className="flex justify-center items-center h-screen bg-gray-100">
              <div className="status-message status-loading">
                  <Loader className="w-5 h-5 spinner" />
                  Chargement de la session utilisateur...
              </div>
          </div>
      );
  }
  
  if (error && !userId) {
      return (
          <div className="flex justify-center items-center h-screen bg-gray-100">
              <div className="status-message status-error">
                  <AlertTriangle className="w-5 h-5" />
                  {error} - Veuillez vous rendre sur la page de connexion.
              </div>
          </div>
      );
  }


  return (
    <>
    <style>{styles.global}</style>
    
    <div className='flex-container'>
        {/* Le Sidebar n'est visible que si l'utilisateur est authentifié */}
        {userId && (
            <SidebarComponent
                onInstantiateWidget={instantiateWidget} 
            />
        )}
        <div className="main-content">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">
                Mon Tableau de Bord Utilisateur (ID: {userId || 'Non connecté'})
            </h1>
            
            {/* Affichage des messages de statut */}
            {loading['instantiate'] && (
                <div className="status-message status-loading">
                    <Loader className="w-5 h-5 spinner" />
                    Instanciation en cours...
                </div>
            )}
            {error && (
                <div className="status-message status-error">
                    <AlertTriangle className="w-5 h-5" />
                    {error}
                </div>
            )}
            {successMessage && (
                <div className="status-message status-success">
                    {successMessage}
                </div>
            )}

            {userId && (
                <>
                    <p className="text-gray-500 mb-4">Widgets actifs (Total: {activeWidgets.length}):</p>
                    <div className="dashboard-grid">
                        {activeWidgets.map((widget) => (
                            <div key={widget.id} className="widget-box">
                                <h2>{widget.widget_name}</h2>
                                <p className="mb-2 text-fuchsia-700">Service: {widget.service_name}</p>
                                <p>ID Instance DB: {widget.id}</p>
                            </div>
                        ))}
                        {activeWidgets.length === 0 && !loading['instantiate'] && (
                            <div className="col-span-full text-center p-8 bg-white rounded-lg shadow-inner text-gray-400">
                                Cliquez sur le **+** dans la barre latérale pour ajouter votre premier widget.
                            </div>
                        )}
                    </div>
                </>
            )}
            
        </div>
    </div>
    </>
  );
}