import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  trainer: "",
  time: "",
  status: "Upcoming",
};

function LiveClasses() {
  const { user } = useAuth();
  const canManageClasses = user?.role === "admin";
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/classes`, { withCredentials: true });
      setClasses(res.data);
      setError("");
    } catch (err) {
      setError("Could not load live classes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const addClass = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/api/classes`, form, { withCredentials: true });
      setClasses((prev) => [res.data, ...prev]);
      setForm(initialForm);
      setError("");
    } catch (err) {
      setError("Could not create class.");
    }
  };

  const updateClassStatus = async (classId, status) => {
    try {
      setUpdatingId(classId);
      const res = await axios.put(
        `${API_BASE_URL}/api/classes/${classId}`,
        { status },
        { withCredentials: true }
      );
      setClasses((prev) => prev.map((item) => (item._id === classId ? res.data : item)));
      setError("");
    } catch (err) {
      setError("Could not update class status.");
    } finally {
      setUpdatingId("");
    }
  };

  const deleteClass = async (classId) => {
    const confirmed = window.confirm("Delete this class?");
    if (!confirmed) return;

    try {
      setDeletingId(classId);
      await axios.delete(`${API_BASE_URL}/api/classes/${classId}`, { withCredentials: true });
      setClasses((prev) => prev.filter((item) => item._id !== classId));
      setError("");
    } catch (err) {
      setError("Could not delete class.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="page">
      <h1>Live Classes</h1>
      <p>
        {canManageClasses
          ? "Track and schedule live class sessions."
          : "Track your live class sessions."}
      </p>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading ? <p>Loading classes...</p> : null}

      {!loading && (
        <div className="features">
          {classes.length === 0 ? (
            <p>No classes scheduled yet.</p>
          ) : (
            classes.map((item) => (
              <div className="card" key={item._id}>
                <h3>{item.title}</h3>
                <p>{item.trainer}</p>
                <p>{item.time}</p>
                <p>Status: {item.status}</p>
                {canManageClasses ? (
                  <div>
                    <select
                      value={item.status}
                      onChange={(e) => updateClassStatus(item._id, e.target.value)}
                      disabled={updatingId === item._id}
                      style={{ padding: "8px", marginRight: "10px" }}
                    >
                      <option>Upcoming</option>
                      <option>Live</option>
                      <option>Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteClass(item._id)}
                      disabled={deletingId === item._id}
                      style={{ backgroundColor: "#b42318" }}
                    >
                      {deletingId === item._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}

      {canManageClasses ? (
        <div style={{ marginTop: "20px", maxWidth: "520px" }}>
          <h3>Add Live Class</h3>
          <form onSubmit={addClass}>
            <input
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Trainer"
              value={form.trainer}
              onChange={(e) => setForm({ ...form, trainer: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Date and time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            >
              <option>Upcoming</option>
              <option>Live</option>
              <option>Completed</option>
            </select>
            <button type="submit">Create Class</button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default LiveClasses;
