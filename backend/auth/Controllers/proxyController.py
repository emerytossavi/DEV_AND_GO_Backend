from flask import Blueprint, request, jsonify
import requests

proxy_bp = Blueprint('proxy', __name__) 

@proxy_bp.route("/api/proxy/reddit", methods=["GET"])
def proxy_reddit_data():
    try:
        subreddit = request.args.get("subreddit")
        limit = request.args.get("limit", 5)

        if not subreddit:
            return jsonify({"error": "Paramètre 'subreddit' manquant"}), 400

        reddit_url = f"https://www.reddit.com/r/{subreddit}/new.json?limit={limit}"

        headers = {
            "User-Agent": "AreaDashboardClient/1.0 (by /u/votre_nom_utilisateur_reddit)"
        }
        
        response = requests.get(reddit_url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            return jsonify({
                "error": f"Erreur de l'API Reddit ({response.status_code})",
                "details": response.text
            }), response.status_code

        return jsonify(response.json()), 200

    except requests.exceptions.Timeout:
        return jsonify({"error": "La requête Reddit a expiré"}), 504
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Erreur de connexion externe: {e}"}), 500
    except Exception as e:
        return jsonify({"error": f"Erreur serveur inattendue: {e}"}), 500