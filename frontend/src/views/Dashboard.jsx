import React, { useEffect, useState } from "react";
import SidebarComponent from "./SidebarComponent";
import axios from "axios";

// Import your widgets
import InteractiveWeather from './../widgets/Météo/Météo';
// import InteractiveWeather from "../widgets/InteractiveWeather";
import SubredditLatest from './../widgets/Reddit/SubredditLatest';
import CryptoLatest from './../widgets/Crypto/CryptoLatest';
import CityForecast from './../widgets/Météo/CityForecast';


const WIDGET_COMPONENTS = {
  subreddit_latest: SubredditLatest,
  city_temperature: InteractiveWeather,
  crypto_latest: CryptoLatest,
  city_forecast: CityForecast,
};

const Dashboard = () => {
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = 1;

  useEffect(() => {
    const fetchUserWidgets = async () => {
      try {
        const res = await axios.get(`api/dashboard/${userId}/widgets`);
        console.log(res.data);
        setWidgets(res.data);
      } catch (err) {
        console.error("Error fetching widgets:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserWidgets();
  }, [userId]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen bg-[#0b0014] text-white">
        Loading dashboard...
      </div>
    );

  return (
    <div className="flex min-h-screen bg-[#fefefe] text-white">
      <SidebarComponent />
      <div className="pl-[20rem] flex-1 p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold text-orange-400 mb-6">
          Dashboard
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {widgets.length === 0 ? (
            <p className="text-gray-400">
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
                    className="bg-[#141423] p-6 rounded-xl shadow-lg text-center text-gray-400"
                  >
                    <p>
                      Unknown widget type:{" "}
                      <span className="text-orange-400 font-semibold">
                        {widget.widget_name}
                      </span>
                    </p>
                  </div>
                );

              // Extract params from widget.config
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
                  className="bg-[#141423] rounded-xl p-4 shadow-lg"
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
