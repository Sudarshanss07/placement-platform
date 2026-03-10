import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";

const initialClassForm = {
  title: "",
  trainer: "",
  time: "",
  status: "Upcoming",
};

function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialClassForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = async () => {
    const results = await Promise.allSettled([
      axios.get(`${API_BASE_URL}/api/students`, { withCredentials: true }),
      axios.get(`${API_BASE_URL}/api/classes`, { withCredentials: true }),
      axios.get(`${API_BASE_URL}/api/jobs`, { withCredentials: true }),
    ]);

    if (results[0].status === "fulfilled") setStudents(results[0].value.data);
    if (results[1].status === "fulfilled") setClasses(results[1].value.data);
    if (results[2].status === "fulfilled") setJobs(results[2].value.data);

    if (results.some((item) => item.status === "rejected")) {
      setError("Some admin data could not be loaded. Check backend connection.");
    } else {
      setError("");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const deleteStudent = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/students/${id}`, { withCredentials: true });
      setStudents((prev) => prev.filter((student) => student.id !== id));
    } catch (err) {
      setError("Failed to remove student.");
    }
  };

  const addClass = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/api/classes`, form, { withCredentials: true });
      setClasses((prev) => [res.data, ...prev]);
      setForm(initialClassForm);
    } catch (err) {
      setError("Failed to create class.");
    }
  };

  if (loading) return <p>Loading admin data...</p>;

  return (
    <div className="page" style={{ padding: "10px 0" }}>
      <h1>Admin Dashboard</h1>
      {error ? <p style={{ color: "crimson" }}>{error}</p> : null}

      <div className="features" style={{ justifyContent: "flex-start" }}>
        <div className="card">
          <h3>Total Students</h3>
          <p>{students.length}</p>
        </div>

        <div className="card">
          <h3>Total Classes</h3>
          <p>{classes.length}</p>
        </div>

        <div className="card">
          <h3>Total Jobs</h3>
          <p>{jobs.length}</p>
        </div>
      </div>

      <div style={{ maxWidth: "540px", marginBottom: "20px" }}>
        <h3>Create Live Class</h3>
        <form onSubmit={addClass}>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Class title"
            required
            style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
          />
          <input
            value={form.trainer}
            onChange={(e) => setForm({ ...form, trainer: e.target.value })}
            placeholder="Trainer"
            required
            style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
          />
          <input
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            placeholder="Date and time"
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
          <button type="submit">Add Class</button>
        </form>
      </div>

      <h3>Students</h3>
      {students.length === 0 ? (
        <p>No students found.</p>
      ) : (
        <div className="table-wrap">
          <table border="1" cellPadding="8" style={{ width: "100%", maxWidth: "800px" }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.course}</td>
                <td>
                  <button
                    onClick={() => deleteStudent(student.id)}
                    style={{ background: "red", color: "white" }}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
