import React, { useEffect, useState } from "react";
import axios from "axios";
import { Home, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "react-router-dom";
import InstanceWidgetComponent from "../components/InstanceWidgetComponent";

const SidebarComponent = ({ onWidgetSaved }) => {
  const [services, setServices] = useState([]);
  const [openService, setOpenService] = useState(null);
  const [selectedWidget, setSelectedWidget] = useState(null);

  useEffect(() => {
    axios
      .get("api/services")
      .then((res) => {
        setServices(res.data);
      })
      .catch((err) => {
        console.error("Error fetching services:", err);
      });
  }, []);

  const toggleService = (id) => {
    setOpenService(openService === id ? null : id);
  };

  const handleAddWidget = (widget) => {
    setSelectedWidget(widget);
  };

  const handleCloseModal = () => {
    setSelectedWidget(null);
  };

  const handleSaveWidget = (data) => {
    const user = JSON.parse(sessionStorage.getItem("user"));;
    const user_id = user.id;

    const form = {
      user_id,
      widget_id: data.widget_id,
      config: data.params,
      refresh_rate: data.refresh_rate,
    };

    console.log("Widget configured:", form);

    axios
      .post("api/dashboard/widgets", form)
      .then((res) => {
        console.log("Widget saved successfully:", res.data);
        if (onWidgetSaved) {
          onWidgetSaved(); 
        }
      })
      .catch((err) => {
        console.error("Error saving widget:", err);
      })
      .finally(() => handleCloseModal());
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

      <div className="services-list flex-1 overflow-y-auto mt-2">
        {services.map((service) => (
          <div key={service.id} className="mb-3">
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
                      onClick={() => handleAddWidget(widget)}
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

      {selectedWidget && (
        <InstanceWidgetComponent
          widget={selectedWidget}
          onClose={handleCloseModal}
          onSave={handleSaveWidget}
        />
      )}
    </div>
  );
};

export default SidebarComponent;