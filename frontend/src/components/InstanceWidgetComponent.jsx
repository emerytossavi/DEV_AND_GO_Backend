import React, { useState } from "react";

const InstanceWidgetComponent = ({ widget, onClose, onSave }) => {
  const [formData, setFormData] = useState(() => {
    const initial = {};
    widget.params.forEach((param) => {
      initial[param.name] = "";
    });
    return {
      ...initial,
      refresh_rate: widget.refresh_default || 600,
    };
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Extract params only (exclude refresh_rate)
    const params = {};
    widget.params.forEach((param) => {
      params[param.name] = formData[param.name];
    });

    onSave({
      widget_id: widget.id,
      refresh_rate: formData.refresh_rate,
      params,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[#141423] text-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
        <h2 className="text-2xl font-bold mb-4 text-orange-400">
          Configure {widget.display_name}
        </h2>
        <p className="text-gray-400 text-sm mb-6">{widget.description}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {widget.params.map((param, index) => (
            <div key={index} className="flex flex-col">
              <label className="text-sm font-medium text-gray-300 mb-1">
                {param.name}{" "}
                {param.is_required && <span className="text-red-500">*</span>}
              </label>

              <input
                type={param.type === "integer" ? "number" : "text"}
                name={param.name}
                required={param.is_required}
                value={formData[param.name]}
                onChange={handleChange}
                className="bg-[#1e1e2d] border border-gray-700 text-white rounded-lg p-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          ))}

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-300 mb-1">
              Refresh Rate (seconds)
            </label>
            <input
              type="number"
              name="refresh_rate"
              value={formData.refresh_rate}
              onChange={handleChange}
              className="bg-[#1e1e2d] border border-gray-700 text-white rounded-lg p-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg transition font-semibold"
            >
              Save Widget
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InstanceWidgetComponent;
