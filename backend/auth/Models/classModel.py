import sqlite3
from Config.db import get_db_connection


class Model:
    table = None
    primary_key = "id"

    def __init__(self, **kwargs):
        self.db = get_db_connection()
        self.conn = self.db
        self.conn.row_factory = sqlite3.Row
        for key, value in kwargs.items():
            setattr(self, key, value)
    
    def create(self, data):
        cols = ", ".join(data.keys())
        placeholders = ", ".join(["?"] * len(data))
        values = tuple(data.values())
        cur = self.conn.cursor()
        cur.execute(
            f"INSERT INTO {self.table} ({cols}) VALUES ({placeholders})", values
        )
        self.conn.commit()
        return cur.lastrowid

    def find(self, _id):
        cur = self.conn.cursor()
        cur.execute(f"SELECT * FROM {self.table} WHERE {self.primary_key} = ?", (_id,))
        row = cur.fetchone()
        return dict(row) if row else None

    def all(self):
        cur = self.conn.cursor()
        cur.execute(f"SELECT * FROM {self.table}")
        rows = cur.fetchall()
        return [dict(r) for r in rows]

    def delete(self, _id):
        cur = self.conn.cursor()
        cur.execute(f"DELETE FROM {self.table} WHERE {self.primary_key} = ?", (_id,))
        self.conn.commit()
        return cur.rowcount

    def update(self, _id, data):
        set_clause = ", ".join([f"{k} = ?" for k in data.keys()])
        values = tuple(data.values()) + (_id,)
        cur = self.conn.cursor()
        cur.execute(
            f"UPDATE {self.table} SET {set_clause} WHERE {self.primary_key} = ?", values
        )
        self.conn.commit()
        return cur.rowcount

    def where(self, column, operator, value):
        self._where_clause = f"WHERE {column} {operator} ?"
        self._where_params = (value,)
        return self

    def first(self):
        sql = f"SELECT * FROM {self.table} {getattr(self, '_where_clause', '')} LIMIT 1"
        cur = self.conn.cursor()
        cur.execute(sql, getattr(self, "_where_params", ()))
        row = cur.fetchone()
        return dict(row) if row else None

    def get(self):
        sql = f"SELECT * FROM {self.table} {getattr(self, '_where_clause', '')}"
        cur = self.conn.cursor()
        cur.execute(sql, getattr(self, "_where_params", ()))
        rows = cur.fetchall()
        return [dict(r) for r in rows]

    def save(self):
        data = self.__dict__.copy()
        data.pop("db", None)
        data.pop("conn", None)

        if getattr(self, self.primary_key, None):
            _id = getattr(self, self.primary_key)
            self.update(_id, data)
        else:
            new_id = self.create(data)
            setattr(self, self.primary_key, new_id)
        return self

    def hasOne(self, related_model, foreign_key, local_key=None):
        local_key = local_key or self.primary_key
        local_value = getattr(self, local_key)
        sql = f"SELECT * FROM {related_model.table} WHERE {foreign_key} = ?"
        cur = self.conn.cursor()
        cur.execute(sql, (local_value,))
        row = cur.fetchone()
        return dict(row) if row else None

    def hasMany(self, related_model, foreign_key, local_key=None):
        local_key = local_key or self.primary_key
        local_value = getattr(self, local_key)
        sql = f"SELECT * FROM {related_model.table} WHERE {foreign_key} = ?"
        cur = self.conn.cursor()
        cur.execute(sql, (local_value,))
        rows = cur.fetchall()
        return [dict(r) for r in rows]

    def belongsTo(self, related_model, foreign_key, owner_key=None):
        owner_key = owner_key or related_model.primary_key
        foreign_value = getattr(self, foreign_key)
        sql = f"SELECT * FROM {related_model.table} WHERE {owner_key} = ?"
        cur = self.conn.cursor()
        cur.execute(sql, (foreign_value,))
        row = cur.fetchone()
        return dict(row) if row else None

    def belongsToMany(self, related_model, pivot_table, foreign_key, related_key):
        local_value = getattr(self, self.primary_key)
        sql = f"""
        SELECT {related_model.table}.*
        FROM {related_model.table}
        JOIN {pivot_table} ON {related_model.table}.id = {pivot_table}.{related_key}
        WHERE {pivot_table}.{foreign_key} = ?
        """
        cur = self.conn.cursor()
        cur.execute(sql, (local_value,))
        rows = cur.fetchall()
        return [dict(r) for r in rows]