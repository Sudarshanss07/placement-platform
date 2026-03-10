import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  company: "",
  location: "",
  type: "Full Time",
  url: "",
  skills: "",
};

function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE_URL}/api/jobs`, { withCredentials: true });
      setJobs(res.data);
    } catch (err) {
      setError("Unable to load jobs right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesType = typeFilter === "All" || job.type === typeFilter;

      if (!query.trim()) {
        return matchesType;
      }

      const text = query.toLowerCase();
      const matchesText =
        job.title?.toLowerCase().includes(text) ||
        job.company?.toLowerCase().includes(text) ||
        job.location?.toLowerCase().includes(text) ||
        (job.skills || []).join(" ").toLowerCase().includes(text);

      return matchesType && matchesText;
    });
  }, [jobs, query, typeFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...form,
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };
      const res = await axios.post(`${API_BASE_URL}/api/jobs`, payload, { withCredentials: true });
      setJobs((prev) => [res.data, ...prev]);
      setForm(initialForm);
    } catch (err) {
      setError("Failed to post job. Check all fields and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm("Delete this job posting?");
    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      await axios.delete(`${API_BASE_URL}/api/jobs/${jobId}`, { withCredentials: true });
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
      setError("");
    } catch (err) {
      setError("Failed to delete job.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="page">
      <h1>Job Opportunities</h1>
      <p>Search platform and online roles{user.role === "admin" ? " and post new opportunities." : "."}</p>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by title, company, location or skills"
        style={{ width: "100%", maxWidth: "520px", margin: "10px 0 20px", padding: "10px" }}
      />
      <select
        value={typeFilter}
        onChange={(e) => setTypeFilter(e.target.value)}
        style={{ width: "100%", maxWidth: "280px", margin: "0 0 20px", padding: "10px" }}
      >
        <option>All</option>
        <option>Full Time</option>
        <option>Internship</option>
        <option>Part Time</option>
        <option>Remote</option>
      </select>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading ? <p>Loading jobs...</p> : null}

      {!loading && (
        <div className="features" style={{ justifyContent: "flex-start" }}>
          {filteredJobs.length === 0 ? (
            <p>No jobs found.</p>
          ) : (
            filteredJobs.map((job) => (
              <div className="card" key={job._id}>
                <h3>{job.title}</h3>
                <p>
                  <strong>{job.company}</strong> - {job.location}
                </p>
                <p>{job.type}</p>
                <p>
                  <strong>Source:</strong> {job.source === "online" ? "Online" : "Platform"}
                </p>
                <p>{(job.skills || []).join(", ") || "No skills listed"}</p>
                <a href={job.url} target="_blank" rel="noreferrer">
                  <button>Apply</button>
                </a>
                {user.role === "admin" && !job.external ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(job._id)}
                    disabled={deletingId === job._id}
                    style={{ marginLeft: "10px", backgroundColor: "#b42318" }}
                  >
                    {deletingId === job._id ? "Deleting..." : "Delete"}
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}

      {user.role === "admin" ? (
        <div style={{ marginTop: "30px", maxWidth: "520px" }}>
          <h3>Post a Job</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Job title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            >
              <option>Full Time</option>
              <option>Internship</option>
              <option>Part Time</option>
              <option>Remote</option>
            </select>
            <input
              type="url"
              placeholder="Application URL"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Skills (comma separated)"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Posting..." : "Post Job"}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default Jobs;
