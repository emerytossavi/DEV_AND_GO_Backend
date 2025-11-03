import os, sys, sqlite3
sys.path.append(os.path.dirname(__file__))

from flask import Flask, g, request, render_template, jsonify, flash

from flask_bcrypt import Bcrypt

import json

from Config.db import *

from Controllers.usersControllers import user_routes


app = Flask ( __name__ ) # means that your app name will be the same as the file

app.register_blueprint(user_routes, url_prefix='/users')


DATABASE = 'dashboard.db'

app.config['DATABASE'] = os.path.join(app.root_path, DATABASE)

app.secret_key = b'_5#y2L"F4Q8z\n\xec]/'



bcrypt = Bcrypt(app)
app.bcrypt = bcrypt # Attach bcrypt to the app object


@app.route ('/')
def index () :
    return ("Waiting for updates !!!")


@app.route('/init-db')
def init_db():
    db = get_db_connection()
    with open('schema.sql', 'r', encoding='utf-8') as f:
        db.executescript(f.read())
    db.commit()
    return "SQLite DB initialised !"


if __name__ == '__main__':
    app.run(debug=True)
