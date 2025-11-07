import re, uuid, os, jwt
from datetime import datetime, timedelta
from flask import request
from werkzeug.security import generate_password_hash, check_password_hash
from Models.model import Model
from Utils.Mailer import *
from dotenv import load_dotenv
from Utils.resetPaswordMail import *

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", 2))


# VALIDATION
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


# ENREGISTREMENT MANUEL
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


# VÉRIFICATION EMAIL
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


# CONNEXION MANUELLE
def login_user(db_module):
    email = request.form["email"]
    password = request.form["password"]

    user_model = Model(db_module, "users")
    user = user_model.find_one("email = ?", (email,))

    if not user or not user["password"]:
        return {"error": "Email ou mot de passe incorrect"}

    if not user["email_verified"]:
        return {
            "error": "Veuillez vérifier votre adresse e-mail avant de vous connecter"
        }

    if not check_password_hash(user["password"], password):
        return {"error": "Email ou mot de passe incorrect"}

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


# ENREGISTREMENT OAUTH GOOGLE
def register_oauth_user(db_module, data):
    email = data.get("email")
    oauth_provider = data.get("oauth_provider")
    oauth_id = data.get("oauth_id")
    access_token = data.get("access_token")

    if not all([email, oauth_provider, oauth_id, access_token]):
        return {"error": "Données incomplètes"}, 400

    user_model = Model(db_module, "users")
    existing_user = user_model.find_one("email = ?", (email,))
    if existing_user:
        user_id = existing_user["id"]
    else:
        user_data = {
            "username": email,
            "email": email,
            "password": None,
            "email_verified": 1,
            "oauth_provider": oauth_provider,
            "oauth_id": oauth_id,
            "created_at": datetime.utcnow(),
        }
        user_id = user_model.create(user_data)

    user = user_model.read(user_id)

    data = {
        "user_id": user["id"],
        "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
    }
    jwt_token = jwt.encode(data, JWT_SECRET, algorithm="HS256")

    expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    token_model = Model(db_module, "tokens")
    token_model.create(
        {
            "user_id": user["id"],
            "token": jwt_token,
            "type": "access",
            "expires_at": expires_at,
        }
    )

    return {
        "message": "Utilisateur OAuth enregistré avec succès",
        "token": jwt_token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "oauth_provider": user["oauth_provider"],
        },
    }


# REINITIALISER LE MOTT DE PASSE
def request_password_reset(db_module):
    email = request.form["email"]

    user_model = Model(db_module, "users")
    user = user_model.find_one("email = ?", (email,))
    if not user:
        return {"error": "Aucun utilisateur trouvé avec cet email."}

    token = str(uuid.uuid4())
    expires_at = datetime.utcnow() + timedelta(hours=1)

    token_model = Model(db_module, "tokens")
    token_model.create(
        {
            "user_id": user["id"],
            "token": token,
            "type": "password_reset",
            "expires_at": expires_at,
        }
    )

    send_reset_password(email, token)

    return {
        "message": "Un lien de réinitialisation du mot de passe a été envoyé à votre adresse email."
    }


def reset_password(db_module):
    token = request.form["token"]
    new_password = request.form["new_password"]
    confirm_password = request.form["confirm_password"]

    if new_password != confirm_password:
        return {"error": "Les mots de passe ne correspondent pas."}

    errors = validate_user_input("testtest", "test.test@example.com", new_password)
    if errors:
        return {"errors": errors}

    hashed_password = generate_password_hash(new_password)
    user_model = Model(db_module, "users")
    result = user_model.reset_password(token, hashed_password)

    if isinstance(result, dict):
        return result
    else:
        return {"error": "Erreur inconnue lors de la réinitialisation."}
