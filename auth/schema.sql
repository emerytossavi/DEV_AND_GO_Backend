DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS tokens;
DROP TABLE IF EXISTS oauth_users;


-- Active les clés étrangères (à faire à chaque ouverture de connexion SQLite)
PRAGMA foreign_keys = ON;

-- CREATE TABLE IF NOT EXISTS users (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     username TEXT NOT NULL UNIQUE,
--     email TEXT NOT NULL UNIQUE,
--     password TEXT NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );


-- ==============================
-- USERS
-- ==============================
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  email_verified BOOLEAN DEFAULT 0,
  verification_token TEXT,
  oauth_provider TEXT,
  oauth_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL, 
    is_used INTEGER DEFAULT 0,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- CREATE TABLE oauth_users (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     nom TEXT NOT NULL,
--     prenom TEXT NOT NULL,
--     email TEXT NOT NULL UNIQUE,
--     access_token TEXT NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );




CREATE TRIGGER update_users_timestamp
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
  UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

-- ==============================
-- SERVICES
-- ==============================
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  display_name TEXT,
  description TEXT,
  requires_auth BOOLEAN DEFAULT 0,
  base_api_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==============================
-- USER_SERVICES
-- ==============================
CREATE TABLE user_services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  service_id INTEGER NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  credentials JSON,              
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- ==============================
-- WIDGETS
-- ==============================
CREATE TABLE widgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  display_name TEXT,
  description TEXT,
  refresh_default INTEGER DEFAULT 300,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- ==============================
-- WIDGET_PARAMS
-- ==============================
CREATE TABLE widget_params (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  widget_id INTEGER NOT NULL,
  param_name TEXT NOT NULL,
  param_type TEXT NOT NULL,
  is_required BOOLEAN DEFAULT 1,
  FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
);

-- ==============================
-- DASHBOARD_WIDGETS
-- ==============================
CREATE TABLE dashboard_widgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  widget_id INTEGER NOT NULL,
  config JSON,
  position_x INTEGER DEFAULT 0,
  position_y INTEGER DEFAULT 0,
  refresh_rate INTEGER,           
  last_refreshed DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
);

-- ==============================
-- ADMIN_SETTINGS
-- ==============================
CREATE TABLE admin_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value JSON
);
