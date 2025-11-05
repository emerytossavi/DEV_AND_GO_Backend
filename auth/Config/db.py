import sqlite3, click
from datetime import datetime
from flask import current_app, g, jsonify

def connect_db():
    return sqlite3.connect(
            current_app.config['DATABASE'],
            detect_types=sqlite3.PARSE_DECLTYPES
        )

def get_db():
    """Connect to the application's configured database. The connection
    is unique for each request and will be reused if this is called
    again.
    """
    if "db" not in g:
        g.db = connect_db()
        g.db.row_factory = sqlite3.Row

    return g.db


def close_db(e=None):
    """If this request connected to the database, close the
    connection.
    """
    db = g.pop("db", None)

    if db is not None:
        db.close()


def init_db():
    """Clear existing data and create new tables."""
    db = get_db()

    with current_app.open_resource("schema.sql") as f:
        db.executescript(f.read().decode("utf8"))
    
    db.commit()


@click.command("init-db")
def init_db_command():
    """Clear existing data and create new tables."""
    init_db()
    click.echo("Initialized the database.")


sqlite3.register_converter("timestamp", lambda v: datetime.fromisoformat(v.decode()))


def init_app(app):
    """Register database functions with the Flask app. This is called by
    the application factory.
    """
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
    
    
def query_db(query, args=(), one=False):
    db = get_db()
    cur = get_db().execute(query, args)
    db.commit()
    # rv = cur.fetchall()
    rv = jsonify([dict(row) for row in cur.fetchall()])
    cur.close()
    return (rv[0] if rv else None) if one else rv


def query_db(query, args=(), one=False):
    db = get_db()
    cur = db.execute(query, args)
    db.commit()
    rows = [dict(row) for row in cur.fetchall()]
    cur.close()
    return rows[0] if one and rows else rows
