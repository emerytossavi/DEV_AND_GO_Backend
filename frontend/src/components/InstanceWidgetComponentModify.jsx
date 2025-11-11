import React, { useState} from "react";
import '../views/Style.css';

const InstanceWidgetComponentModify = ({ widget, onClose, onSave}) => {
  const [formData, setFormData] = useState(() => {
    const initial = {};
    widget.params.forEach((param) => {
      initial[param.name] = widget.current_params?.[param.name] || "";
});

    return {
...initial,
      refresh_rate: widget.refresh_rate || widget.refresh_default || 600,
};
});

  const handleChange = (e) => {
    const { name, value} = e.target;
    const updatedForm = {
...formData,
      [name]: value,
};
    setFormData(updatedForm);

    // Mise à jour immédiate du widget (optionnel)
    const params = {};
    widget.params.forEach((param) => {
      params[param.name] = updatedForm[param.name];
});

    onSave({
      widget_id: widget.id,
      refresh_rate: updatedForm.refresh_rate,
      params,
});
};

  const handleSubmit = (e) => {
    e.preventDefault();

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
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">
          Configure {widget.display_name}
        </h2>
        <p className="modal-description">{widget.description}</p>

        <form onSubmit={handleSubmit} className="form-layout">
          {widget.params.map((param, index) => (
            <div key={index} className="form-group">
              <label className="form-label">
                {param.name}
                {param.is_required && <span className="required-star">*</span>}
              </label>
              <input
                type={param.type === "integer"? "number": "text"}
                name={param.name}
                required={param.is_required}
                value={formData[param.name]}
                onChange={handleChange}
                className="form-input"
              />
            </div>
))}

          <div className="form-group">
            <label className="form-label">Refresh Rate (seconds)</label>
            <input
              type="number"
              name="refresh_rate"
              value={formData.refresh_rate}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="button-cancel"
>
              Cancel
            </button>
            <button
              type="submit"
              className="button-submit"
>
              Save Widget
            </button>
          </div>
        </form>
      </div>
    </div>
);
};

export default InstanceWidgetComponentModify;
