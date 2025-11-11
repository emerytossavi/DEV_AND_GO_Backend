import React, { useEffect, useState } from "react";
import SidebarComponent from "./SidebarComponent";
import axios from "axios";

import InstanceWidgetComponentModify from '../components/InstanceWidgetComponentModify'

import InteractiveWeather from './../widgets/Météo/Météo';
import SubredditLatest from './../widgets/Reddit/SubredditLatest';
import SubredditTop from './../widgets/Reddit/SubredditTop';
import CryptoLatest from './../widgets/Crypto/CryptoLatest';
import CryptoComparison from './../widgets/Crypto/CryptoComparison';
import CityForecast from './../widgets/Météo/CityForecast';
import WidgetActions from "../components/WidgetActions";
import InstagramFollowersWidget from './../widgets/FollowersInstagram/FollowersInstagram';
import GoogleSearch from './../widgets/GoogleSearch/GoogleSearch'

import '../views/Style.css';

axios.defaults.withCredentials = true;

const WIDGET_COMPONENTS = {
 subreddit_latest: SubredditLatest,
 subreddit_top: SubredditTop,
 city_temperature: InteractiveWeather,

 crypto_latest: CryptoLatest,
 crypto_comparison: CryptoComparison,
 city_forecast: CityForecast,
 instagram: InstagramFollowersWidget,
 search_results: GoogleSearch
};

const Dashboard = () => {
 const [widgets, setWidgets] = useState([]);
 const [loading, setLoading] = useState(true);
 const [refreshKey, setRefreshKey] = useState(0);
 const user = JSON.parse(sessionStorage.getItem("user"));;
 const userId = user.id;
 const [deleteError, setDeleteError] = useState(null);


 const refreshDashboard = () => {
  setRefreshKey(prevKey => prevKey + 1);
 };


const handleDeleteWidget = async (widgetId) => {
  setDeleteError(null);

  if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce widget ?")) {
      return;
  }
  
  try {
    const response = await axios.delete(`/api/dashboard/widgets/${widgetId}`);
    
    if (response.status === 200) {
        console.log(`Widget ${widgetId} supprimé avec succès.`);
        refreshDashboard(); 
    }
  } catch (error) {
    let errorMessage = "Erreur inconnue lors de la suppression.";

    if (error.response) {
        const status = error.response.status;
        if (status === 401 || status === 403) {
            errorMessage = "Vous n'êtes pas autorisé à supprimer ce widget. Veuillez vous connecter.";
        } else if (status === 404) {
            errorMessage = "Le widget n'a pas été trouvé (peut-être déjà supprimé).";
        } else if (error.response.data && error.response.data.error) {
            errorMessage = `Erreur du serveur : ${error.response.data.error}`;
        }
    }
    
    console.error("Erreur de suppression:", error);
    setDeleteError(errorMessage); 
  }
};

const handleEditWidget = (widget) => {
  console.log(`Edit requested for widget:`, widget);
  InstanceWidgetComponentModify(widget)
 };



 useEffect(() => {
  const fetchUserWidgets = async () => {
   try {
    const res = await axios.get(`api/dashboard/${userId}/widgets`);
    setWidgets(res.data);
   } catch (err) {
    console.error("Error fetching widgets:", err);
   } finally {
    setLoading(false);
   }
  };
  fetchUserWidgets();
 }, [userId, refreshKey]);

 if (loading)
  return (
   <div className="loading-screen">
    Loading dashboard...
   </div>
  );

 return (
  <div className="app-container">
   <SidebarComponent onWidgetSaved={refreshDashboard}/>
   <div className="dashboard-content-area">
    <h1 className="dashboard-title">
     Dashboard
    </h1>

    {deleteError && (
      <div className="error-message-bar">
        {deleteError}
      </div>
    )}

    <div className="widgets-grid">
     {widgets.length === 0 ? (
      <p className="no-widgets-message">
       No widgets added yet.
      </p>
     ) : (
      widgets.map((widget) => {
       const WidgetComponent =
        WIDGET_COMPONENTS[widget.widget_name] || null;

       if (!WidgetComponent)
        return (
         <div
          key={widget.id}
          className="widget-wrapper unknown-widget"
         >
          <p>
           Unknown widget type:{" "}
           <span className="unknown-widget-name">
            {widget.widget_name}
           </span>
          </p>
         </div>
        );

       const props = {
        ...widget.config,
        querySubreddit: widget.config.subreddit,
        limit: widget.config.limit,
        finalUrl: widget.final_url,
        refresh_rate: widget.refresh_rate,
       };

       return (
        <div
         key={widget.id}
         className="widget-wrapper"
        >
          <WidgetActions 
            widgetId={widget.id}
            onDelete={handleDeleteWidget}
            onEdit={() => handleEditWidget(widget)}
         />
         <WidgetComponent {...props} />
        </div>
       );
      })
     )}
    </div>
   </div>
  </div>
 );
};

export default Dashboard;