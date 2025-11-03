import sqlite3
from Config.db import get_db_connection

class Model:

    def __init__(self):
        self.db = get_db_connection()

    def _row_to_dict(self, row):
        return dict(row) if row is not None else None

    def create(self, table, data):
        try:
            if not data:
                raise ValueError("No data provided for insert")
            cols = ", ".join(data.keys())
            positions = ", ".join(["?"] * len(data))
            values = tuple(data.values())
            conn = self.db
            cur = conn.cursor()
            cur.execute(f"INSERT INTO {table} ({cols}) VALUES ({positions})", values)
            last_id = cur.lastrowid
            conn.commit()
            conn.close()
            return last_id
        except Exception as e:
            raise Exception("Insertion error: " + str(e))

    def read(self, table, row_id=None, where=None, params=()):
        try:
            conn = self.db
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            if row_id is not None:
                cur.execute(f"SELECT * FROM {table} WHERE id = ?", (row_id,))
                row = cur.fetchone()
                conn.close()
                return self._row_to_dict(row)
            sql = f"SELECT * FROM {table}"
            if where:
                sql += " WHERE " + where
            cur.execute(sql, params)
            rows = cur.fetchall()
            conn.close()
            return [dict(r) for r in rows]
        except Exception as e:
            raise Exception("Retrieve error: " + str(e))

    def update(self, table, row_id, data):
        try :
            if not data:
                raise ValueError("No data provided for update")
            set_clause = ", ".join([f"{col} = ?" for col in data.keys()])
            values = tuple(data.values()) + (row_id,)
            conn = self.db
            cur = conn.cursor()
            cur.execute(f"UPDATE {table} SET {set_clause} WHERE id = ?", values)
            affected = cur.rowcount
            conn.commit()
            conn.close()
            return affected
        except Exception as e:
            raise Exception("Update error: " + str(e))

    def delete(self, table, row_id):
        try :
            conn = self.db
            cur = conn.cursor()
            cur.execute(f"DELETE FROM {table} WHERE id = ?", (row_id,))
            affected = cur.rowcount
            conn.commit()
            conn.close()
            return affected
        except Exception as e:
            raise Exception("Update error: " + str(e))
