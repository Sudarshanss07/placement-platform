import { useEffect, useState } from "react";
import apiClient from "../lib/apiClient";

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
  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    course: "",
    password: "",
  });
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editingForm, setEditingForm] = useState({ name: "", email: "", course: "" });
  const [creatingStudent, setCreatingStudent] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = async () => {
    const results = await Promise.allSettled([
      apiClient.get(`/api/students`),
      apiClient.get(`/api/classes`),
      apiClient.get(`/api/jobs`),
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
      await apiClient.delete(`/api/students/${id}`);
      setStudents((prev) => prev.filter((student) => student.id !== id));
    } catch (err) {
      setError("Failed to remove student.");
    }
  };

  const startEditStudent = (student) => {
    setEditingStudentId(student.id);
    setEditingForm({
      name: student.name || "",
      email: student.email || "",
      course: student.course || "",
    });
  };

  const cancelEditStudent = () => {
    setEditingStudentId(null);
    setEditingForm({ name: "", email: "", course: "" });
  };

  const saveStudent = async () => {
    if (!editingStudentId) return;
    setSavingStudent(true);
    setError("");
    try {
      const res = await apiClient.put(`/api/students/${editingStudentId}`, editingForm);
      setStudents((prev) =>
        prev.map((student) => (student.id === editingStudentId ? res.data : student))
      );
      cancelEditStudent();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update student.");
    } finally {
      setSavingStudent(false);
    }
  };

  const createStudent = async (e) => {
    e.preventDefault();
    setCreatingStudent(true);
    setError("");
    try {
      const res = await apiClient.post(`/api/students`, studentForm);
      setStudents((prev) => [res.data, ...prev]);
      setStudentForm({ name: "", email: "", course: "", password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create student.");
    } finally {
      setCreatingStudent(false);
    }
  };

  const addClass = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.post(`/api/classes`, form);
      setClasses((prev) => [res.data, ...prev]);
      setForm(initialClassForm);
    } catch (err) {
      setError("Failed to create class.");
    }
  };

  if (loading) return <p>Loading admin data...</p>;

  return (
    <div className="page admin-shell">
      <div className="admin-header">
        <div>
          <p className="admin-kicker">Operations Center</p>
          <h1>Admin Dashboard</h1>
          <p className="admin-subtitle">
            Monitor platform activity, manage students, and schedule live classes.
          </p>
        </div>
        <div className="admin-status">
          <div className="admin-status-dot" />
          <span>Systems online</span>
        </div>
      </div>

      {error ? <p className="admin-error">{error}</p> : null}

      <div className="admin-grid">
        <div className="stat-card">
          <p>Total Students</p>
          <h3>{students.length}</h3>
          <span className="stat-meta">Active enrollments</span>
        </div>

        <div className="stat-card">
          <p>Total Classes</p>
          <h3>{classes.length}</h3>
          <span className="stat-meta">Live sessions</span>
        </div>

        <div className="stat-card">
          <p>Total Jobs</p>
          <h3>{jobs.length}</h3>
          <span className="stat-meta">Open postings</span>
        </div>
      </div>

      <div className="admin-panels">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Create Live Class</h3>
              <p className="panel-subtitle">Schedule a new class for students.</p>
            </div>
          </div>
          <form onSubmit={addClass} className="admin-form">
            <div className="admin-form-row">
              <label>
                Class title
                <input
                  className="admin-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Advanced DSA: Graphs"
                  required
                />
              </label>
              <label>
                Trainer
                <input
                  className="admin-input"
                  value={form.trainer}
                  onChange={(e) => setForm({ ...form, trainer: e.target.value })}
                  placeholder="Priya Sharma"
                  required
                />
              </label>
            </div>
            <div className="admin-form-row">
              <label>
                Date and time
                <input
                  className="admin-input"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder="Mar 20, 6:00 PM"
                  required
                />
              </label>
              <label>
                Status
                <select
                  className="admin-select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Upcoming</option>
                  <option>Live</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>
            <button className="admin-button" type="submit">
              Add Class
            </button>
          </form>
        </section>

        <section className="panel panel-wide">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Students</h3>
              <p className="panel-subtitle">Manage student profiles and access.</p>
            </div>
            <span className="admin-badge">{students.length} total</span>
          </div>
          <form className="admin-form admin-form--compact" onSubmit={createStudent}>
            <div className="admin-form-row">
              <label>
                Name
                <input
                  className="admin-input"
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  placeholder="Student name"
                  required
                />
              </label>
              <label>
                Email
                <input
                  className="admin-input"
                  type="email"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  placeholder="student@email.com"
                  required
                />
              </label>
            </div>
            <div className="admin-form-row">
              <label>
                Course
                <input
                  className="admin-input"
                  value={studentForm.course}
                  onChange={(e) => setStudentForm({ ...studentForm, course: e.target.value })}
                  placeholder="Full Stack"
                />
              </label>
              <label>
                Temporary password
                <input
                  className="admin-input"
                  type="password"
                  value={studentForm.password}
                  onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  placeholder="Set initial password"
                  required
                />
              </label>
            </div>
            <button className="admin-button" type="submit" disabled={creatingStudent}>
              {creatingStudent ? "Creating..." : "Add Student"}
            </button>
          </form>
          {students.length === 0 ? (
            <p className="panel-empty">No students found.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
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
                      <td>
                        {editingStudentId === student.id ? (
                          <input
                            className="admin-input"
                            value={editingForm.name}
                            onChange={(e) =>
                              setEditingForm({ ...editingForm, name: e.target.value })
                            }
                          />
                        ) : (
                          student.name
                        )}
                      </td>
                      <td>
                        {editingStudentId === student.id ? (
                          <input
                            className="admin-input"
                            type="email"
                            value={editingForm.email}
                            onChange={(e) =>
                              setEditingForm({ ...editingForm, email: e.target.value })
                            }
                          />
                        ) : (
                          student.email
                        )}
                      </td>
                      <td>
                        {editingStudentId === student.id ? (
                          <input
                            className="admin-input"
                            value={editingForm.course}
                            onChange={(e) =>
                              setEditingForm({ ...editingForm, course: e.target.value })
                            }
                          />
                        ) : (
                          student.course
                        )}
                      </td>
                      <td className="admin-actions">
                        {editingStudentId === student.id ? (
                          <>
                            <button
                              className="admin-button"
                              onClick={saveStudent}
                              disabled={savingStudent}
                            >
                              {savingStudent ? "Saving..." : "Save"}
                            </button>
                            <button className="admin-button admin-button--ghost" onClick={cancelEditStudent}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button className="admin-button" onClick={() => startEditStudent(student)}>
                              Edit
                            </button>
                            <button
                              className="admin-button admin-button--danger"
                              onClick={() => deleteStudent(student.id)}
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
