import { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        if (user.role === "admin") {
          const res = await axios.get(`${API_BASE_URL}/api/students`, { withCredentials: true });
          setStudents(res.data);
        } else {
          const res = await axios.get(`${API_BASE_URL}/api/students/me`, { withCredentials: true });
          setProfile(res.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user.role]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/students/${id}`, { withCredentials: true });
      setStudents((prev) => prev.filter((student) => student.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  if (user.role === "student") {
    return (
      <div className="page">
        <h1>My Profile</h1>
        {error ? <p style={{ color: "crimson" }}>{error}</p> : null}
        {profile ? (
          <div className="card" style={{ textAlign: "left", maxWidth: "520px", width: "100%" }}>
            <p>
              <strong>Name:</strong> {profile.name}
            </p>
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
            <p>
              <strong>Role:</strong> {profile.role}
            </p>
            <p>
              <strong>Course:</strong> {profile.course || "Not selected yet"}
            </p>
          </div>
        ) : (
          <p>Profile not found.</p>
        )}
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Manage Students</h1>
      {error ? <p style={{ color: "crimson" }}>{error}</p> : null}
      {students.length === 0 ? (
        <p>No students found</p>
      ) : (
        <div className="table-wrap">
          <table border="1" cellPadding="10" style={{ width: "100%", marginTop: "20px" }}>
            <thead style={{ background: "#f2f2f2" }}>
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
                  <td>{student.course || "-"}</td>
                  <td>
                    <button
                      onClick={() => handleDelete(student.id)}
                      style={{
                        background: "red",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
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

export default Students;
