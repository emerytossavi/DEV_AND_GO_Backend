import React from 'react';
import '../views/Style.css'
import { Trash2, Edit } from 'lucide-react';

const WidgetActions = ({ onEdit, onDelete, widgetId }) => {
  return (
    <div className="widget-actions-container">
      <button 
        onClick={() => onEdit(widgetId)} 
        className="action-button edit-button"
        title="Modifier le widget"
      >
        <Edit className="action-icon" />
      </button>
      <button 
        onClick={() => onDelete(widgetId)} 
        className="action-button delete-button"
        title="Supprimer le widget"
      >
        <Trash2 className="action-icon" />
      </button>
    </div>
  );
};

export default WidgetActions;