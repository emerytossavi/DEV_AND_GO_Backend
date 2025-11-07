from flask import Blueprint, request, jsonify, session
from Models.widget import Widget
from Models.widgetParam import WidgetParam
from Models.dashboardWidget import DashboardWidget
import json
from Utils.Login import login_required

widget_bp = Blueprint("widget", __name__)

# widget params
@widget_bp.route("/widgets/<int:widget_id>/params", methods=["GET"])
@login_required
def get_widget_params(widget_id):
    widget = Widget().find(widget_id)
    if not widget:
        return jsonify({"error": "Widget not found"}), 404

    params = WidgetParam().where("widget_id", "=", widget_id).get()
    return jsonify({
        "widget": widget,
        "params": params
    }), 200

# create user's widget
@widget_bp.route("/dashboard/widgets", methods=["POST"])
# @login_required
def create_user_widget():
    data = request.get_json()

    user_id = data.get("user_id")
    widget_id = data.get("widget_id")
    config = data.get("config")  # dict {param_name: value, ...}
    refresh_rate = data.get("refresh_rate", 10000)
    position_x = data.get("position_x", 0)
    position_y = data.get("position_y", 0)

    if not user_id or not widget_id or not config:
        return jsonify({"error": "Missing user_id, widget_id, or config"}), 400

    widget = Widget().find(widget_id)
    if not widget:
        return jsonify({"error": "Invalid widget"}), 404

    # on transforme le config dict en JSON pour enregistrement dbb
    config_json = json.dumps(config)

    new_user_widget = DashboardWidget(
        user_id=user_id,
        widget_id=widget_id,
        config=config_json,
        position_x=position_x,
        position_y=position_y,
        refresh_rate=refresh_rate
    )
    new_user_widget.save()

    return jsonify({
        "message": "Widget created successfully",
        "widget_instance": {
            "id": getattr(new_user_widget, "id", None),
            "widget_id": widget_id,
            "user_id": user_id,
            "config": config,
            "refresh_rate": refresh_rate
        }
    }), 201
    
# user update widget
@widget_bp.route("/dashboard/widgets/<int:id>", methods=["PUT"])
@login_required
def update_user_widget(id):
    user_id = session.get("userId")
    data = request.get_json()

    widget = DashboardWidget().find(id)
    if not widget:
        return jsonify({"error": "Widget not found"}), 404

    # Vérifie que le widget appartient bien à l'utilisateur connecté
    if widget["userId"] != user_id:
        return jsonify({"error": "Unauthorized"}), 403

    update_data = {}
    if "config" in data:
        update_data["config"] = json.dumps(data["config"])
    if "refresh_rate" in data:
        update_data["refresh_rate"] = data["refresh_rate"]

    DashboardWidget().update(id, update_data)
    return jsonify({"message": "Widget updated successfully"}), 200



# user delete widget
@widget_bp.route("/dashboard/widgets/<int:id>", methods=["DELETE"])
@login_required
def delete_user_widget(id):
    user_id = session.get("userId")

    widget = DashboardWidget().find(id)
    print(widget['user_id'])
    if not widget:
        return jsonify({"error": "Widget not found"}), 404

    if widget["user_id"] != user_id:
        return jsonify({"error": "Unauthorized"}), 403

    DashboardWidget().delete(id)
    return jsonify({"message": "Widget deleted successfully"}), 200