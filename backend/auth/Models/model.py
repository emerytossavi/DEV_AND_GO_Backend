import sqlite3
from datetime import datetime

class Model:
    def __init__(self, db_conn, table):
        if hasattr(db_conn, "get_db"):
            self.conn = db_conn.get_db()
        else:
            self.conn = db_conn

        self.conn.row_factory = sqlite3.Row
        self.table = table

    def create(self, data):
        cursor = self.conn.cursor()

        if self.table == 'users':
            query = """
                INSERT INTO users (username, email, password, email_verified, verification_token, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """
            values = (
                data['username'],
                data['email'],
                data['password'],
                data.get('email_verified', 0),
                data.get('verification_token'),
                data.get('created_at', datetime.now())
            )

        elif self.table == 'tokens':
            query = """
                INSERT INTO tokens (user_id, token, type, is_used, expires_at, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """
            values = (
                data['user_id'],
                data['token'],
                data['type'],
                data.get('is_used', 0),
                data['expires_at'],
                data.get('created_at', datetime.now())
            )
            
        elif self.table == 'oauth_users':
            query = """
                INSERT INTO oauth_users (nom, prenom, email, access_token, created_at)
                VALUES (?, ?, ?, ?, ?)
            """
            values = (
                data['nom'],
                data['prenom'],
                data['email'],
                data['access_token'],
                data.get('created_at', datetime.now())
            )

        else:
            raise ValueError("Table inconnue")

        cursor.execute(query, values)
        self.conn.commit()
        inserted_id = cursor.lastrowid
        cursor.close()
        return inserted_id

    def read(self, id=None, filter_by=None):
        cursor = self.conn.cursor()

        if id:
            cursor.execute(f"SELECT * FROM {self.table} WHERE id = ?", (id,))
            result = cursor.fetchone()

        elif filter_by and self.table == 'tokens':
            cursor.execute("SELECT * FROM tokens WHERE token = ?", (filter_by,))
            result = cursor.fetchone()

        else:
            cursor.execute(f"SELECT * FROM {self.table}")
            result = cursor.fetchall()

        cursor.close()
        return result

    def update(self, data):
        cursor = self.conn.cursor()

        if self.table == 'users':
            query = """
                UPDATE users
                SET username = ?, email = ?, password = ?, email_verified = ?, verification_token = ?
                WHERE id = ?
            """
            values = (
                data['username'],
                data['email'],
                data['password'],
                data.get('email_verified', 0),
                data.get('verification_token'),
                data['id']
            )

        elif self.table == 'tokens':
            query = """
                UPDATE tokens
                SET is_used = ?, expires_at = ?
                WHERE id = ?
            """
            values = (
                data.get('is_used', 1),
                data['expires_at'],
                data['id']
            )

        else:
            raise ValueError("Table non modifiable")

        cursor.execute(query, values)
        self.conn.commit()
        cursor.close()
        return data['id']

    def delete(self, id):
        cursor = self.conn.cursor()
        cursor.execute(f"DELETE FROM {self.table} WHERE id = ?", (id,))
        self.conn.commit()
        cursor.close()
        return True

    def find_one(self, condition, params):
        cursor = self.conn.cursor()
        query = f"SELECT * FROM {self.table} WHERE {condition} LIMIT 1"
        cursor.execute(query, params)
        result = cursor.fetchone()
        cursor.close()
        return result
    
    def reset_password(self, token, hashed_password):
        if self.table != "users":
            raise ValueError("Cette méthode ne peut être utilisée que sur la table 'users'.")

        token_model = Model(self.conn, "tokens")
        token_data = token_model.find_one("token = ? AND type = ?", (token, "password_reset"))

        if not token_data:
            return {"error": "Token invalide."}
        if token_data["is_used"]:
            return {"error": "Ce lien a déjà été utilisé."}
        if token_data["expires_at"] < datetime.utcnow():
            return {"error": "Le lien a expiré."}

        cursor = self.conn.cursor()
        cursor.execute(
            "UPDATE users SET password = ? WHERE id = ?",
            (hashed_password, token_data["user_id"])
        )
        self.conn.commit()
        cursor.close()

        token_model.update({
            "id": token_data["id"],
            "is_used": 1,
            "expires_at": token_data["expires_at"],
        })

        return {"message": "Votre mot de passe a été réinitialisé avec succès."}

