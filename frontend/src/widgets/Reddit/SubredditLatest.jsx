import React, { useState, useEffect } from "react";
import SidebarComponent from "../../views/SidebarComponent";

export const InteractiveRedditPosts = () => {
  const [subreddit, setSubreddit] = useState("");
  const [querySubreddit, setQuerySubreddit] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!querySubreddit) return;

    const fetchRedditPosts = async () => {
      setLoading(true);
      setError(null);
      setPosts([]);

      const API_URL = `https://www.reddit.com/r/${querySubreddit}/new.json?limit=10`;

      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`The subreddit "${querySubreddit}" was not found.`);
          }
          throw new Error(`HTTP Error ${response.status}`);
        }

        const data = await response.json();
        if (!data.data?.children?.length) {
          throw new Error("No posts found on this subreddit.");
        }

        setPosts(data.data.children);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRedditPosts();
  }, [querySubreddit]);

  const handleSubredditChange = (e) => setSubreddit(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (subreddit.trim()) setQuerySubreddit(subreddit.trim());
  };

  return (
    <div className="flex min-h-screen bg-[#0b0014] text-white">
      {/* <SidebarComponent /> */}

      <div className="flex-1 flex justify-center items-start p-8">
        <div className="w-full max-w-2xl bg-[#141423] rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6 text-orange-400">
            Reddit - Latest Posts
          </h2>

          <form onSubmit={handleSubmit} className="flex gap-3 mb-4">
            <input
              type="text"
              value={subreddit}
              onChange={handleSubredditChange}
              placeholder="Enter a subreddit (e.g. reactjs)"
              className="flex-1 bg-[#1e1e2d] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 transition text-white font-semibold px-4 py-2 rounded-lg"
            >
              {loading ? "Loading..." : "Fetch Posts"}
            </button>
          </form>

          {error && (
            <p className="text-red-400 bg-red-950/30 p-2 rounded mb-3">
              {error}
            </p>
          )}

          {loading && !error && (
            <p className="text-yellow-400 mb-3">Loading recent posts...</p>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="flex flex-col gap-3">
              {posts.map((post, index) => {
                const item = post.data;
                return (
                  <div
                    key={index}
                    className="bg-[#1e1e2d] hover:bg-[#2a2a3b] transition p-4 rounded-lg"
                  >
                    <a
                      href={`https://reddit.com${item.permalink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-400 font-semibold hover:underline"
                    >
                      {item.title}
                    </a>
                    <p className="text-gray-400 text-sm mt-1">
                      👍 {item.ups} | 💬 {item.num_comments} | Posted by{" "}
                      {item.author}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && !error && posts.length === 0 && querySubreddit && (
            <p className="text-gray-400">
              No posts found for <strong>r/{querySubreddit}</strong>.
            </p>
          )}

          {!querySubreddit && (
            <p className="text-gray-500 mt-4">
              Enter a subreddit name to see the latest posts.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveRedditPosts;
