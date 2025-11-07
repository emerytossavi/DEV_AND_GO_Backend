import React, { useState, useEffect } from "react";

const InteractiveReddit = ({ subreddit, limit = 5, refresh_rate = 600000 }) => {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const API_BASE_URL = "http://127.0.0.1:5000";

  const fetchReddit = async () => {
    try {
      setLoading(true);
      
      const url = new URL(`${API_BASE_URL}/api/proxy/reddit`);
      url.searchParams.append('subreddit', subreddit);
      url.searchParams.append('limit', limit);

      const res = await fetch(url); 
      
      if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || `HTTP Error ${res.status}`);
      }
      
      const json = await res.json();
      setPosts(json.data.children); 
      
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchReddit();
  }, [subreddit, limit, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="w-full max-w-md text-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-orange-400">r/{subreddit} – Latest Posts</h2>

      {error && <p className="text-red-400">{error}</p>}
      {loading && <p className="text-yellow-400">Loading posts...</p>}

      {!loading && posts.length > 0 && (
        <ul className="space-y-2">
          {posts.map((post, idx) => (
            <li key={idx} className="p-3 rounded-lg hover:bg-[#2a2a3b] transition">
              <a href={`https://reddit.com${post.data.permalink}`} target="_blank" rel="noreferrer">
                <p className="font-semibold text-orange-400">{post.data.title}</p>
                <p className="text-gray-400 text-sm">
                  👍 {post.data.ups} • 💬 {post.data.num_comments}
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default InteractiveReddit;
