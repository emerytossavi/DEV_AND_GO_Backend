-- DROP TABLE IF EXISTS users;
-- DROP TABLE IF EXISTS tokens;
-- DROP TABLE IF EXISTS oauth_users;


PRAGMA foreign_keys = ON;


CREATE TABLE IF NOT EXISTS users (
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



CREATE TRIGGER update_users_timestamp
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
  UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;


CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  display_name TEXT,
  description TEXT,
  requires_auth BOOLEAN DEFAULT 0,
  base_api_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS user_services (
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


CREATE TABLE IF NOT EXISTS widgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  display_name TEXT,
  description TEXT,
  refresh_default INTEGER DEFAULT 300,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS widget_params (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  widget_id INTEGER NOT NULL,
  param_name TEXT NOT NULL,
  param_type TEXT NOT NULL,
  is_required BOOLEAN DEFAULT 1,
  FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS dashboard_widgets (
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


CREATE TABLE IF NOT EXISTS admin_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value JSON
);


-- For services
INSERT INTO services (name, display_name, description, requires_auth, base_api_url, created_at)
VALUES
('weather', 'Weather', 'Provides public weather data using OpenWeather API', 0, 'https://api.openweathermap.org/data/2.5', CURRENT_TIMESTAMP),
('reddit', 'Reddit', 'Fetches posts and discussions from public Reddit communities', 0, 'https://www.reddit.com', CURRENT_TIMESTAMP),
('youtube', 'YouTube', 'Displays private and public YouTube data using OAuth2', 1, 'https://www.googleapis.com/youtube/v3', CURRENT_TIMESTAMP),
('linkedin', 'LinkedIn', 'Shows profile and company data through OAuth2', 1, 'https://api.linkedin.com/v2', CURRENT_TIMESTAMP),
('crypto', 'Crypto', "Displays crypto's evolution", 0, 'https://data-api.coindesk.com/index/cc/v1/latest/tick', CURRENT_TIMESTAMP),
('search', 'Google Search', "Google Search", 0, 'https://www.googleapis.com/customsearch/v1', CURRENT_TIMESTAMP);

-- For widgets
INSERT INTO widgets (service_id, name, display_name, description, refresh_default, created_at)
VALUES
(1, 'city_temperature', 'City Temperature', 'Displays the current temperature of a given city', 600, CURRENT_TIMESTAMP),
(1, 'city_forecast', 'City Forecast', 'Shows a 5-day weather forecast for a given city', 600, CURRENT_TIMESTAMP),

(2, 'subreddit_latest', 'Subreddit Latest Posts', 'Lists the most recent posts from a subreddit', 600, CURRENT_TIMESTAMP),
(2, 'subreddit_top', 'Subreddit Top Posts', 'Lists top-rated posts from a subreddit', 600, CURRENT_TIMESTAMP),

(3, 'channel_info', 'Channel Info', 'Displays statistics and info for a YouTube channel', 600, CURRENT_TIMESTAMP),
(3, 'video_comments', 'Video Comments', 'Shows the latest comments from a specific YouTube video', 600, CURRENT_TIMESTAMP),

(4, 'profile_summary', 'Profile Summary', 'Displays user profile details (headline, name, location)', 600, CURRENT_TIMESTAMP),
(4, 'company_updates', 'Company Updates', 'Displays recent posts from a specific LinkedIn company page', 600, CURRENT_TIMESTAMP),

(5, 'crypto_latest', 'Crypto Latest Price', 'Displays the latest price of a specific cryptocurrency', 600, CURRENT_TIMESTAMP),
(5, 'crypto_comparison', 'Crypto Comparison', 'Compares prices between two cryptocurrencies', 600, CURRENT_TIMESTAMP),
(5, 'crypto_history', 'Crypto Historical Data', 'Displays historical OHLCV data for a crypto', 600, CURRENT_TIMESTAMP),

(6, 'search_results', 'Search Results', 'Displays Google search results for a given keyword', 600, CURRENT_TIMESTAMP);


-- For widgets parameters
INSERT INTO widget_params (widget_id, param_name, param_type, is_required)
VALUES
(1, 'city', 'string', 1),
(1, 'units', 'string', 0),
(2, 'city', 'string', 1),
(2, 'units', 'string', 0),

(3, 'subreddit', 'string', 1),
(3, 'limit', 'integer', 0),
(4, 'subreddit', 'string', 1),
(4, 'limit', 'integer', 0),

(5, 'channel_id', 'string', 1),

(6, 'video_id', 'string', 1),
(6, 'limit', 'integer', 0),

(7, 'company_id', 'string', 1),

(9, 'market', 'string', 1),
(9, 'symbol', 'string', 1),

(10, 'market', 'string', 1),
(10, 'symbol1', 'string', 1),
(10, 'symbol2', 'string', 1),

(11, 'market', 'string', 1),
(11, 'symbol', 'string', 1),
(11, 'start', 'string', 1),
(11, 'end', 'string', 1),

(12, 'query', 'string', 1);