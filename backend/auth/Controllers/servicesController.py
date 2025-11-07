import re, uuid, os, jwt
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from Models.model import Model
from Utils.Mailer import send_verification_email
from dotenv import load_dotenv
from Models.widgetParam import WidgetParam

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", 2))


from Models.service import Service
from Models.userService import UserService
from Models.widget import Widget

service_bp = Blueprint("service", __name__)

# Get all services    
@service_bp.route("/services", methods=["GET"])
def get_services():
    try:
        all_services = Service().all()
        results = []

        # join widgets to each services
        for service in all_services:
            widgets = Widget().where("service_id", "=", service["id"]).get()
            widget_list = []

            # join widgets with params
            for widget in widgets:
                params = WidgetParam().where("widget_id", "=", widget["id"]).get()

                widget_data = dict(widget)
                widget_data["params"] = [
                    {
                        "name": p["param_name"],
                        "type": p["param_type"],
                        "is_required": bool(p["is_required"])
                    }
                    for p in params
                ]

                widget_list.append(widget_data)

            service_data = dict(service)
            service_data["widgets"] = widget_list
            results.append(service_data)

        return jsonify(results), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# service info
@service_bp.route("/services/<int:id>", methods=["GET"])
def get_service(id):
    service = Service().find(id)
    if not service:
        return jsonify({"error": "Service not found"}), 404
    return jsonify(service)

# service widgets
@service_bp.route("/services/<int:id>/widgets", methods=["GET"])
def get_widgets(id):
    widgets = Widget().where("service_id", "=", id).get()
    return jsonify(widgets)

# service activation by user
@service_bp.route("/user/services/subscribe", methods=["POST"])
def subscribe_service():
    data = request.json
    user_id = data.get("user_id")
    service_id = data.get("service_id")
    token = data.get("access_token")

    if not user_id or not service_id:
        return jsonify({"error": "Missing user_id or service_id"}), 400

    us = UserService(user_id=user_id, service_id=service_id, access_token=token)
    us.save()

    return jsonify({"message": "Subscribed successfully"}), 201

# user's services
@service_bp.route("/user/<int:user_id>/services", methods=["GET"])
def user_services(user_id):
    us_model = UserService()
    services = us_model.where("user_id", "=", user_id).get()
    return jsonify(services)
