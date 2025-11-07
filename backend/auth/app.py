from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    session,
    url_for,
    redirect,
    send_from_directory,
)
import os
from dotenv import load_dotenv
from authlib.integrations.flask_client import OAuth
import Config.db as db
from Controllers.usersController import *
from flask_cors import CORS


# Inclusion des instances Blueprint des controllers
from Controllers.dashboardController import dashboard_bp
from Controllers.servicesController import service_bp
from Controllers.widgetsController import widget_bp
from Controllers.aboutController import about_bp
from Controllers.proxyController import proxy_bp

load_dotenv()

app = Flask(__name__)
# app = Flask(__name__, static_folder='../../frontend/dist', static_url_path='/')
CORS(
    app,
    resources={r"/api/*": {"origins": "http://localhost:5173"}},
    supports_credentials=True,
    allow_headers=["Content-Type", "Authorization", "X-Requested-With"],
)
db.init_app(app)

# Appel des routess depuis le controller via Blueprint
app.register_blueprint(dashboard_bp, url_prefix="/api")
app.register_blueprint(service_bp, url_prefix="/api")
app.register_blueprint(widget_bp, url_prefix="/api")
app.register_blueprint(about_bp)
app.register_blueprint(proxy_bp)

# Configuration via .env
app.config.from_mapping(
    DATABASE=os.path.join(app.root_path, os.getenv("DB_NAME")),
    SECRET_KEY=os.getenv("SECRET_KEY", "developpement_key"),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 1025)),
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    JWT_EXPIRATION_HOURS=int(os.getenv("JWT_EXPIRATION_HOURS", 2)),
)

# OAuth Configuration
oauth = OAuth(app)
google = oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)


# Routes
@app.route("/")
def home():
    try:
        return render_template("home.html"), 200
    except Exception:
        return jsonify({"error": "Erreur lors du chargement de la home page"}), 500


@app.route("/api/register", methods=["GET", "POST"])
def register():
    try:
        # if request.method == "GET":
        # return render_template("register.html"), 200
        # return send_from_directory(app.static_folder, "index.html"), 200
        if request.method == "POST":
            result = register_user(db)
            if isinstance(result, dict) and "errors" in result:
                return jsonify({"errors": result["errors"]}), 400
            return jsonify({"message": "Inscription réussie", "user": result}), 201
    except Exception as e:
        print("Erreur backend :", str(e))
        return jsonify({"error": "Erreur lors de l'inscription"}), 500


@app.route("/api/login", methods=["GET", "POST"])
def login():
    try:
        # if request.method == "GET":
        #     return render_template("login.html"), 200
        user = login_user(db)
        if "error" in user:
            return jsonify({"message": user["error"]}), 401

        session["userId"] = user["user"]["id"]
        session["email"] = user["user"]["email"]
        session["token"] = user.get("token")

        return jsonify({"message": "Connexion réussie", "user": user}), 200
    except Exception:
        return jsonify({"error": "Erreur lors de la connexion"}), 500


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Déconnexion réussie"}), 200


# VERIFIER LE MAIL
@app.route("/verify-email/<token>", methods=["GET"])
def verify_email(token):
    try:
        result = verify_email_controller(db, token)
        if "error" in result:
            return redirect(
                f"http://localhost:5173/email-verification?success=false&message={result['error']}"
            )
        return redirect("http://localhost:5173/email-verification?success=true")
    except Exception as e:
        return redirect(
            f"http://localhost:5173/email-verification?success=false&message={str(e)}"
        )


# Google OAuth Routes
@app.route("/login/google")
def login_google():
    redirect_uri = url_for("authorized_google", _external=True)
    return google.authorize_redirect(redirect_uri)


@app.route("/login/google/callback")
def authorized_google():
    try:
        token = google.authorize_access_token()
        user_info = token.get("userinfo")

        if not user_info:
            return (
                jsonify(
                    {"error": "Impossible de récupérer les informations utilisateur"}
                ),
                400,
            )

        oauth_data = {
            "email": user_info["email"],
            "oauth_provider": "google",
            "oauth_id": user_info["sub"],
            "access_token": token["access_token"],
        }

        result = register_oauth_user(db_module=db, data=oauth_data)
        if "error" in result:
            return jsonify(result), 400

        session["userId"] = result["user"]["id"]
        session["username"] = result["user"].get("username", result["user"]["email"])
        session["email"] = result["user"]["email"]
        session["token"] = oauth_data["access_token"]

        # return redirect(url_for("dashboard"))
        return redirect("http://localhost:5173/dashboard")

    except Exception as e:
        return jsonify({"error": f"Erreur OAuth: {str(e)}"}), 500


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


# REINITIALISER LE MOT DE PASSE
@app.route("/api/reset/token", methods=["POST"])
def reset_password_route():
    return reset_password(db)


@app.route("/api/reset-password-request", methods=["POST"])
def reset_password_request():
    return request_password_reset(db)


@app.route("/reset/<token>", methods=["GET"])
def show_reset_form(token):
    return redirect(f"http://localhost:5173/reset-password?token={token}")

# GATEWAY
@app.route("/api/me", methods=["GET"])
def get_current_user():
    try:
        user_id = session.get("userId")
        if not user_id:
            return jsonify({"user": []}), 401

        user_model = Model(db, "users")
        user = user_model.read(id=user_id)

        if not user:
            return jsonify({"error": "Utilisateur introuvable"}), 404

        user_data = dict(user)

        user_data.pop("password", None)
        user_data.pop("verification_token", None)

        return jsonify({"user": user_data}), 200

    except Exception as e:
        return (
            jsonify(
                {
                    "error": "Erreur lors de la récupération de l'utilisateur",
                    "details": str(e),
                }
            ),
            500,
        )




# Lancement de l'application
if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
