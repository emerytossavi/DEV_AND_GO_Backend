import re, uuid
from datetime import datetime, timedelta
from flask import request
import jwt, os
from werkzeug.security import generate_password_hash, check_password_hash
from Models.model import Model
from Utils.Mailer import send_verification_email
from dotenv import load_dotenv

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", 2))


def validate_user_input(username, email, password):
    errors = []

    if len(username) < 5:
        errors.append("Le nom d'utilisateur doit contenir au moins 5 caractères.")

    email_regex = r"^[\w\.-]+@[\w\.-]+\.\w+$"
    if not re.match(email_regex, email):
        errors.append("Adresse email invalide.")

    password_regex = r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$"
    if not re.match(password_regex, password):
        errors.append(
            "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial."
        )

    return errors


def register_user(db_module):
    username = request.form["username"]
    email = request.form["email"]
    password = request.form["password"]
    confirm_password = request.form["confirm_password"]

    errors = validate_user_input(username, email, password)
    if password != confirm_password:
        errors.append("Les mots de passe ne correspondent pas.")
    if errors:
        return {"errors": errors}

    user_model = Model(db_module, "users")
    existing = user_model.find_one("email = ? OR username = ?", (email, username))
    if existing:
        return {"errors": ["Email ou nom d'utilisateur déjà utilisé."]}

    user_data = {
        "username": username,
        "email": email,
        "password": generate_password_hash(password),
        "email_verified": 0,
        "verification_token": None,
        "created_at": datetime.utcnow(),
    }

    user_id = user_model.create(user_data)

    token = str(uuid.uuid4())
    expires_at = datetime.utcnow() + timedelta(hours=24)
    token_model = Model(db_module, "tokens")
    token_model.create(
        {
            "user_id": user_id,
            "token": token,
            "type": "email_verification",
            "expires_at": expires_at,
        }
    )

    send_verification_email(email, token)

    user = user_model.read(user_id)
    return {"id": user["id"], "email": user["email"], "username": user["username"]}


def verify_email_controller(db_module, token):
    token_model = Model(db_module, "tokens")
    token_data = token_model.find_one(
        "token = ? AND type = ?", (token, "email_verification")
    )

    if not token_data:
        return {"error": "Token invalide"}
    if token_data["is_used"]:
        return {"error": "Ce lien a déjà été utilisé"}
    if token_data["expires_at"] < datetime.now():
        return {"error": "Le lien a expiré"}

    token_model.update(
        {"id": token_data["id"], "is_used": 1, "expires_at": token_data["expires_at"]}
    )

    user_model = Model(db_module, "users")
    cursor = db_module.get_db().cursor()
    cursor.execute(
        """
        UPDATE users
        SET email_verified = 1
        WHERE id = ?
    """,
        (token_data["user_id"],),
    )
    db_module.get_db().commit()
    cursor.close()

    return {"message": "Email vérifié avec succès"}


def login_user(db_module):
    username = request.form["username"]
    password = request.form["password"]

    user_model = Model(db_module, "users")
    user = user_model.find_one("username = ?", (username,))

    if not user:
        return {"error": "Nom d'utilisateur ou mot de passe incorrect"}

    if not user["email_verified"]:
        return {
            "error": "Veuillez vérifier votre adresse e-mail avant de vous connecter"
        }

    if not check_password_hash(user["password"], password):
        return {"error": "Nom d'utilisateur ou mot de passe incorrect"}

    data = {
        "user_id": user["id"],
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
    }
    token = jwt.encode(data, JWT_SECRET, algorithm="HS256")

    expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    token_model = Model(db_module, "tokens")
    token_model.create(
        {
            "user_id": user["id"],
            "token": token,
            "type": "access",
            "expires_at": expires_at,
        }
    )

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
        },
    }


def register_oauth_user(db_module):
    data = request.get_json()

    nom = data.get("nom")
    prenom = data.get("prenom")
    email = data.get("email")
    access_token = data.get("access_token")

    if not all([nom, prenom, email, access_token]):
        return {"error": "Données incomplètes"}, 400

    user_model = Model(db_module, "oauth_users")
    existing_user = user_model.find_one("email = ?", (email,))
    if existing_user:
        return {
            "message": "Utilisateur déjà enregistré",
            "user": {
                "id": existing_user["id"],
                "nom": existing_user["nom"],
                "prenom": existing_user["prenom"],
                "email": existing_user["email"],
            },
        }

    user_data = {
        "nom": nom,
        "prenom": prenom,
        "email": email,
        "access_token": access_token,
        "created_at": datetime.utcnow(),
    }

    user_id = user_model.create(user_data)
    user = user_model.read(user_id)

    return {
        "message": "Utilisateur OAuth enregistré avec succès",
        "user": {
            "id": user["id"],
            "nom": user["nom"],
            "prenom": user["prenom"],
            "email": user["email"],
        },
    }
