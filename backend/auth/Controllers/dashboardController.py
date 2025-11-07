from flask import Blueprint, jsonify
from Models.dashboardWidget import DashboardWidget
from Models.widget import Widget
from Models.service import Service
import json
import urllib.parse

dashboard_bp = Blueprint("dashboard", __name__)

SERVICE_API_KEYS = {
    "weather": None,
    "reddit": None
}


@dashboard_bp.route("/dashboard/<int:user_id>/widgets", methods=["GET"])
def get_user_widgets(user_id):
    
    try :
    
        user_widgets = DashboardWidget().where("user_id", "=", user_id).get()

        result = []

        for uw in user_widgets:
            widget = Widget().find(uw["widget_id"])
            if not widget:
                continue

            service = Service().find(widget["service_id"])
            if not service:
                continue

            config = json.loads(uw["config"]) if uw["config"] else {}

            base_url = service["base_api_url"].rstrip("/")
            endpoint = widget["name"]

            query_params = urllib.parse.urlencode(config)
            full_url = f"{base_url}/{endpoint}?{query_params}" if query_params else f"{base_url}/{endpoint}"

            api_key = SERVICE_API_KEYS.get(service["name"])
            if api_key:
                sep = "&" if "?" in full_url else "?"
                full_url = f"{full_url}{sep}appid={api_key}"

            result.append({
                "id": uw["id"],
                "service": service["name"],
                "widget_name": widget["name"],
                "base_api_url": base_url,
                "config": config,
                "final_url": "https://www.reddit.com/r/subreddit/new.json?limit=2",
                "refresh_rate": uw.get("refresh_rate")
            })

        return jsonify(result)
    except Exception as e:
        return jsonify({
            "error": f"{str(e)}"
        }), 500