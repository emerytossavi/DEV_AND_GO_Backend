import React, { useState, useEffect } from "react";
import { Search, Loader2, AlertTriangle, Instagram, User } from "lucide-react";

const BASE_API_URL = "https://instagram-social-api.p.rapidapi.com/v1/followers?username_or_id_or_url=";
const RAPIDAPI_HEADERS = {
  "X-RapidAPI-Key": "25a40137d9msh31bffdc04dd9a97p16dde1jsn2309ce4a79ff",
  "X-RapidAPI-Host": "instagram-social-api.p.rapidapi.com",
};

const InstagramFollowersWidget = ({ refresh_rate = 600000 }) => {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [lastSearch, setLastSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFollowers = async (query) => {
    if (!query) {
      setError("Please enter a valid username.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${BASE_API_URL}${encodeURIComponent(query)}`, {
        method: "GET",
        headers: RAPIDAPI_HEADERS,
      });

      const text = await response.text();
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${text.substring(0, 80)}...`);
      }

      const result = JSON.parse(text);
      if (!result.data?.items) throw new Error("No followers found or private account.");

      setData(result.data.items);
      setLastSearch(query);
      console.log(`Followers refreshed for @${query} at ${new Date().toLocaleTimeString()}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh when data exists
  useEffect(() => {
    if (lastSearch && refresh_rate > 0) {
      const interval = setInterval(() => {
        fetchFollowers(lastSearch);
      }, refresh_rate);
      return () => clearInterval(interval);
    }
  }, [lastSearch, refresh_rate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      fetchFollowers(username.trim());
    } else {
      setError("Please enter a username.");
    }
  };

  return (
    <div className="bg-[#141423] text-white rounded-2xl shadow-lg p-6 w-full max-w-md mx-auto transition-all">
      <h2 className="text-2xl font-bold mb-4 text-pink-400 flex items-center gap-2">
        <Instagram className="w-6 h-6 text-pink-500" />
        Instagram Followers
      </h2>

      <form onSubmit={handleSubmit} className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Enter username (e.g. mrbeast)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={loading}
          className="flex-1 bg-[#1e1e2d] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-pink-500 hover:bg-pink-600 px-3 py-2 rounded-lg transition flex items-center gap-1"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {loading ? "..." : "Go"}
        </button>
      </form>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-400 p-3 rounded mb-3 text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !error && (
        <p className="text-yellow-400">Loading followers for @{lastSearch || username}...</p>
      )}

      {!loading && !error && data && data.length > 0 && (
        <div className="space-y-2 max-h-72 overflow-y-auto">
          <h3 className="font-semibold mb-2 text-pink-400">
            Followers of @{lastSearch} ({data.length})
          </h3>
          {data.slice(0, 10).map((follower, index) => (
            <div
              key={index}
              className="flex justify-between items-center bg-[#1e1e2d] p-3 rounded-lg hover:bg-[#2a2a3b] transition"
            >
              <div className="flex items-center gap-2">
                <img
                  src={follower.profile_pic_url || "https://cdn-icons-png.flaticon.com/512/2111/2111463.png"}
                  alt={follower.username}
                  className="w-8 h-8 rounded-full"
                />
                <div>
                  <p className="text-sm font-medium">{follower.full_name || follower.username}</p>
                  <p className="text-xs text-gray-400">@{follower.username}</p>
                </div>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded ${
                  follower.is_private ? "bg-red-500/30 text-red-300" : "bg-green-500/30 text-green-300"
                }`}
              >
                {follower.is_private ? "Private" : "Public"}
              </span>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && !data && (
        <p className="text-gray-400 mt-4">Start by entering a username above.</p>
      )}
    </div>
  );
};

export default InstagramFollowersWidget;
