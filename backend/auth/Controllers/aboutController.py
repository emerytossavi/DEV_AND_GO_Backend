from flask import Blueprint, jsonify, request
from Models.service import Service
from Models.widget import Widget
from Models.widgetParam import WidgetParam
import time

about_bp = Blueprint("about", __name__)

@about_bp.route("/about.json", methods=["GET"])
def about():
    try:
        
        # Get user's IP address
        host_ip = request.remote_addr

        current_time = int(time.time())

        services_data = []
        services = Service().all()

        for service in services:
            widgets = Widget().where("service_id", "=", service["id"]).get()
            widget_list = []

            for widget in widgets:
                params = WidgetParam().where("widget_id", "=", widget["id"]).get()
                widget_list.append({
                    "name": widget["name"],
                    "description": widget["description"],
                    "params": [{"name": param["param_name"], "type": param["param_type"]} for param in params]
                })

            services_data.append({
                "name": service["name"],
                "widgets": widget_list
            })

        return jsonify({
            "customer": {"host": host_ip},
            "server": {
                "current_time": current_time,
                "services": services_data
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
