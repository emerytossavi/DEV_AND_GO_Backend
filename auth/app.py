from flask import Flask, render_template, request, jsonify, session, url_for
import os
import Config.db as db
from dotenv import load_dotenv
from Controllers.usersController import *
from werkzeug.security import check_password_hash
from flask import redirect, render_template
from flask import Flask, url_for, render_template, redirect
from authlib.integrations.flask_client import OAuth

load_dotenv()
app = Flask(__name__)
db.init_app(app)
app.config.from_mapping(
    DATABASE=os.path.join(app.root_path, os.getenv('DB_NAME')),
    SECRET_KEY='developpement_key'
)


oauth = OAuth(app)
oauth = OAuth(app)
google = oauth.register(
    name='google',
    client_id=os.getenv('GOOGLE_CLIENT_ID'),
    client_secret=os.getenv('GOOGLE_CLIENT_SECRET'),
    server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
    client_kwargs={
        'scope': 'openid email profile'
    }
)

@app.route('/login/google')
def login_google():
    redirect_uri = url_for('authorized', _external=True)
    return google.authorize_redirect(redirect_uri)

@app.route('/login/google/callback')
def authorized():
    token = google.authorize_access_token()
    # user_info = google.parse_id_token(token)
    user_info = token.get('userinfo')
    session['user'] = user_info
    return redirect(url_for('dashboard'))

@app.route('/')
def home():
    try:
        return render_template('home.html'), 200
    except Exception:
        return jsonify({'error': 'Erreur lors du chargement de la home page'}), 500

@app.route("/register", methods=['GET', 'POST'])
def register():
    try:
        if request.method == 'GET':
            return render_template("register.html"), 200
        if request.method == 'POST':
            result = register_user(db)
            if isinstance(result, dict) and 'errors' in result:
                return jsonify({'errors': result['errors']}), 400
            return jsonify({'message': "Inscription réussie", 'user': result}), 201
    except Exception as e:
        # return {"error": str(e)}

        return jsonify({'error': "Erreur lors de l'inscription"}), 500

@app.route("/login", methods=['GET', 'POST'])
def login():
    try:
        if request.method == 'GET':
            return render_template("login.html"), 200
        if request.method == 'POST':
            user = login_user(db)
            if 'error' in user:
                return jsonify({'message': user['error']}), 401
            session['userId'] = user['user']['id']
            session['username'] = user['user']['username']
            return jsonify({'message': "Connexion réussie", 'user': user}), 200
    except Exception as e:
        # return {"error": str(e)}

        return jsonify({'error': 'Erreur lors de la connexion'}), 500
    
    
    
@app.route("/logout", methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Déconnexion réussie'}), 200


# route pour verifier l'email
@app.route("/verify-email/<token>", methods=['GET'])
def verify_email(token):
    try:
        result = verify_email_controller(db, token)
        if 'error' in result:
            return render_template("email_verification_result.html", message=result['error'], success=False)
        return redirect("/login")
    except Exception as e:
        return render_template("email_verification_result.html", message=str(e), success=False)


# route test pour Oauth
@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')


# @app.route("/user", methods=['GET'])
# @app.route("/user/<int:userId>", methods=['DELETE', 'PUT', 'GET'])
# def user_route(userId=None):
#     try:
#         if request.method == 'DELETE' and userId is not None:
#             delete_user_controller(db, userId)
#             return jsonify({'message': "Utilisateur supprimé"}), 200

#         if request.method == 'PUT' and userId is not None:
#             user = update_user_controller(db, userId)
#             return jsonify({'message': 'Utilisateur mis à jour', 'user': user}), 200

#         if request.method == 'GET' and userId is not None:
#             user = get_user_controller(db, userId)
#             if user:
#                 return jsonify({
#                     'id': user['id'],
#                     'email': user['email'],
#                     'username': user['username']
#                 }), 200
#             else:
#                 return jsonify({'error': 'Utilisateur non trouvé'}), 404

#         if request.method == 'GET' and userId is None:
#             users_ = get_all_user_controller(db)
#             users = [
#                 {
#                     "id": user["id"],
#                     "email": user["email"],
#                     "username": user["username"]
#                 }
#                 for user in users_ if isinstance(user, dict)
#             ]
#             return jsonify(users), 200

#     except Exception as e:
#         print(e)
#         return jsonify({'error': 'Erreur lors du traitement des utilisateurs'}), 500


if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
