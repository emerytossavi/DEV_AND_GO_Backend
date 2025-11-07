import React, { useEffect, useState } from "react";
import SidebarComponent from "./SidebarComponent";
import axios from "axios";

import InteractiveWeather from './../widgets/Météo/Météo';
import SubredditLatest from './../widgets/Reddit/SubredditLatest';
import CryptoLatest from './../widgets/Crypto/CryptoLatest';
import CityForecast from './../widgets/Météo/CityForecast';

import '../views/Style.css';


const WIDGET_COMPONENTS = {
 subreddit_latest: SubredditLatest,
 city_temperature: InteractiveWeather,
 crypto_latest: CryptoLatest,
 city_forecast: CityForecast,
};

const Dashboard = () => {
 const [widgets, setWidgets] = useState([]);
 const [loading, setLoading] = useState(true);
 const [refreshKey, setRefreshKey] = useState(0);
 const user = sessionStorage.getItem("user");
 const userId = user.id;


 const refreshDashboard = () => {
  setRefreshKey(prevKey => prevKey + 1);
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
        refreshRate: widget.refresh_rate,
       };

       return (
        <div
         key={widget.id}
         className="widget-wrapper"
        >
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