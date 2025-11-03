import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'flaskr.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    return conn


def connect_db():
    rv = sqlite3.connect(app.config['DATABASE'])
    rv.row_factory = sqlite3.Row
    return rv

    
def init_db():
    db = get_db_connection()
    db = db.cursor()
    with open('schema.sql', 'r', encoding='utf-8') as f:
        db.executescript(f.read())
    db.commit()
    return "SQLite DB initialised !"


def connect_db():
    rv = sqlite3.connect(app.config['DATABASE'])
    rv.row_factory = sqlite3.Row
    return rv