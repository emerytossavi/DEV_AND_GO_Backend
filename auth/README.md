# C-COD-240-COT-2-1-flaskd01-1

Application web développée avec **Flask**, divisée en deux services principaux :

- **Service d'authentification** : Fournit des routes API pour l'inscription, la connexion et la gestion des utilisateurs.
- **Service client (frontend)** : Consomme les API du service d'authentification et affiche des vues pour la liste des utilisateurs et les profils individuels (CRUD).

---

## Technologies utilisées

- Python 3
- Flask
- SQLite3
- TailwindCSS

---

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/ton-utilisateur/C-COD-240-COT-2-1-flaskd01-1.git
cd C-COD-240-COT-2-1-flaskd01-1

python -m venv .venv 
source .venv/bin/activate #sur linux et macOS
.venv\Scripts\activate #sur Windows
pip install -r requirements.txt


flask run
flask --app client run --port 3000
```

## Routes API

### Authentification & Utilisateurs

Méthode : GET  
Route : /register  
Description : Affiche le formulaire d'inscription

Méthode : POST  
Route : /register  
Description : Crée un nouvel utilisateur

Méthode : GET  
Route : /login  
Description : Affiche le formulaire de connexion

Méthode : POST  
Route : /login  
Description : Connecte un utilisateur

Méthode : POST  
Route : /logout  
Description : Déconnecte l'utilisateur

Méthode : GET  
Route : /user  
Description : Récupère tous les utilisateurs

Méthode : GET  
Route : /user/<userId>  
Description : Récupère un utilisateur par son ID

Méthode : PUT  
Route : /user/<userId>  
Description : Met à jour un utilisateur

Méthode : DELETE  
Route : /user/<userId>  
Description : Supprime un utilisateur

---

### Articles

Méthode : GET  
Route : /article  
Description : Récupère tous les articles

Méthode : POST  
Route : /article  
Description : Crée un nouvel article (authentification requise)

Méthode : GET  
Route : /article/<article_id>  
Description : Récupère un article par son ID

Méthode : PUT  
Route : /article/<article_id>  
Description : Met à jour un article (authentification + propriétaire requis)

Méthode : DELETE  
Route : /article/<article_id>  
Description : Supprime un article (authentification + propriétaire requis)

---

### Commentaires

Méthode : POST  
Route : /comment  
Description : Crée un commentaire (authentification requise)

Méthode : GET  
Route : /comment/<article_id>  
Description : Récupère les commentaires d’un article

Méthode : PUT  
Route : /comment/<comment_id>  
Description : Met à jour un commentaire (authentification + propriétaire requis)

Méthode : DELETE  
Route : /comment/<comment_id>  
Description : Supprime un commentaire (authentification + propriétaire requis)

---

### Autres

Méthode : GET  
Route : /  
Description : Affiche la page d’accueil
