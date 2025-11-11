import React, { useState, useEffect } from "react";

const InteractiveRedditTop = ({ subreddit = "reactjs", limit = 5, refresh_rate = 600000 }) => {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchRedditTop = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://www.reddit.com/r/${subreddit}/top.json?t=day&limit=${limit}`
      );
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      const json = await res.json();
      setPosts(json.data.children);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRedditTop();
  }, [subreddit, limit, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="w-full max-w-md bg-[#141423] text-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-orange-400">
          r/{subreddit} – Top Posts
        </h2>
      </div>

      {error && (
        <p className="text-red-400 bg-red-950/30 p-2 rounded mb-3">
          {error}
        </p>
      )}

      {loading && <p className="text-yellow-400 mb-3">Loading top posts...</p>}

      {!loading && !error && posts.length > 0 && (
        <ul className="space-y-3">
          {posts.map((post, idx) => (
            <li
              key={idx}
              className="bg-[#1e1e2d] p-3 rounded-lg hover:bg-[#2a2a3b] transition"
            >
              <a
                href={`https://reddit.com${post.data.permalink}`}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <p className="font-semibold text-orange-400 truncate">
                  {post.data.title}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  👍 {post.data.ups.toLocaleString()} • 💬 {post.data.num_comments} • 🧑 {post.data.author}
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="text-gray-400 mt-4">
          No top posts found for r/{subreddit}.
        </p>
      )}
    </div>
  );
};

export default InteractiveRedditTop;
