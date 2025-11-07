import React, { useEffect, useState } from "react";
import axios from "axios";
import { Home, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "react-router-dom";

const SERVICES_URL = "http://127.0.0.1:5000/services";

// Le composant reçoit la fonction d'instanciation du parent
const SidebarComponent = ({ onInstantiateWidget }) => {
  const [services, setServices] = useState([]);
  const [openService, setOpenService] = useState(null);

  useEffect(() => {
    // Note: L'appel GET ne nécessite pas withCredentials: true
    axios
      .get(SERVICES_URL)
      .then((res) => {
        setServices(res.data);
      })
      .catch((err) => {
        console.error("Error fetching services:", err);
        // C'est ici que l'erreur CORS apparaît si le backend n'est pas configuré.
      });
  }, []);

  const toggleService = (id) => {
    setOpenService(openService === id ? null : id);
  };
  
  // NOUVELLE FONCTION pour gérer le clic du bouton '+'
  const handleAddWidget = (service, widget) => {
    // Pour l'exemple, nous passons une configuration vide.
    // Dans un cas réel, vous vérifieriez si 'widget.params' est vide ou non.
    console.log('Add widget : ', widget, 'du service :', service)
    const config = {}; 

    if (onInstantiateWidget) {
        // Appel de la fonction du parent pour lancer la requête POST vers le backend
        onInstantiateWidget({
            widget_id: widget.id,
            serviceName: service.display_name,
            widgetName: widget.display_name || widget.name,
            config: config,
        });
    }
  };


  return (
    <div className="sidebar w-64 bg-[#0b0014] text-gray-200 h-screen flex flex-col p-4">
      <div className="logo-group flex items-center mb-6">
        <div className="login-logo-icon bg-fuchsia-600 w-6 h-6 rounded mr-2"></div>
        <span className="text-lg font-bold">Corp's Dev</span>
      </div>

      <div className="nav-links mb-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 p-2 hover:bg-fuchsia-700 rounded-md transition"
        >
          <Home className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="sidebar-separator my-2">
        <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">
          Widgets
        </div>
        <div className="h-[1px] bg-gray-700"></div>
      </div>

      {/* Liste des services + widgets */}
      <div className="services-list flex-1 overflow-y-auto mt-2">
        {services.map((service) => (
          <div key={service.id} className="mb-3">
            {/* Header du service */}
            <button
              onClick={() => toggleService(service.id)}
              className="flex items-center justify-between w-full text-left p-2 rounded hover:bg-fuchsia-700 transition"
            >
              <span className="font-semibold">{service.display_name}</span>
              {openService === service.id ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {/* Widgets déroulants */}
            {openService === service.id && (
              <div className="ml-4 mt-1 space-y-1">
                {service.widgets?.map((widget) => (
                  <div
                    key={widget.id}
                    className="flex items-center justify-between p-2 text-sm hover:bg-gray-800 rounded transition"
                  >
                    <span>{widget.display_name || widget.name}</span>
                    <button
                      className="p-1 hover:text-fuchsia-400 transition"
                      // UTILISE MAINTENANT handleAddWidget AU LIEU DE console.log
                      onClick={() => handleAddWidget(service, widget)}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SidebarComponent;