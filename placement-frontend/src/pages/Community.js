import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/community`, { withCredentials: true });
      setPosts(res.data);
      setError("");
    } catch (err) {
      setError("Could not load community posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        author,
        message,
        tags: tags
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };
      const res = await axios.post(`${API_BASE_URL}/api/community`, payload, { withCredentials: true });
      setPosts((prev) => [res.data, ...prev]);
      setAuthor("");
      setMessage("");
      setTags("");
      setError("");
    } catch (err) {
      setError("Could not publish your post.");
    }
  };

  return (
    <div className="page">
      <h1>Student Community</h1>
      <p>Community feed{user.role === "admin" ? " with admin posting controls." : "."}</p>

      {user.role === "admin" ? (
        <form onSubmit={onSubmit} style={{ maxWidth: "700px", marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="Your name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />
          <textarea
            placeholder="Share your question, update or tip"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={4}
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />
          <button type="submit">Post</button>
        </form>
      ) : null}

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading ? <p>Loading posts...</p> : null}

      {!loading &&
        posts.map((post) => (
          <div className="card" key={post._id} style={{ width: "100%", maxWidth: "700px", textAlign: "left" }}>
            <h3>{post.author}</h3>
            <p>{post.message}</p>
            <p style={{ color: "#555", fontSize: "14px" }}>
              {(post.tags || []).map((tag) => `#${tag}`).join(" ")}
            </p>
          </div>
        ))}
    </div>
  );
}

export default Community;
