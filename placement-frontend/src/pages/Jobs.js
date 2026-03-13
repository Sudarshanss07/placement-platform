import { useEffect, useMemo, useState } from "react";
import apiClient from "../lib/apiClient";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  company: "",
  location: "",
  type: "Full Time",
  url: "",
  skills: "",
};

const initialCompanyForm = {
  name: "",
  website: "",
  location: "",
  industry: "",
  description: "",
  logoUrl: "",
};

function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [form, setForm] = useState(initialForm);
  const [companyForm, setCompanyForm] = useState(initialCompanyForm);
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [editingCompanyForm, setEditingCompanyForm] = useState(initialCompanyForm);
  const [submitting, setSubmitting] = useState(false);
  const [companySaving, setCompanySaving] = useState(false);
  const [companyDeletingId, setCompanyDeletingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [applyJobId, setApplyJobId] = useState(null);
  const [applyForm, setApplyForm] = useState({ resumeUrl: "", coverLetter: "" });
  const [applying, setApplying] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");
      const [jobsRes, companiesRes] = await Promise.all([
        apiClient.get(`/api/jobs`),
        apiClient.get(`/api/companies`),
      ]);
      setJobs(jobsRes.data);
      setCompanies(companiesRes.data);
    } catch (err) {
      setError("Unable to load jobs right now.");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      if (user?.role === "student") {
        const res = await apiClient.get(`/api/applications/me`);
        setApplications(res.data);
      }
      if (user?.role === "admin") {
        const res = await apiClient.get(`/api/applications`);
        setApplications(res.data);
      }
    } catch (err) {
      setApplications([]);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  useEffect(() => {
    if (user?.role) {
      fetchApplications();
    }
  }, [user?.role]);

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

  const applicationsByJobId = useMemo(() => {
    if (!Array.isArray(applications)) return {};
    return applications.reduce((acc, app) => {
      if (app?.job?._id) {
        acc[app.job._id] = app;
      }
      return acc;
    }, {});
  }, [applications]);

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
      const res = await apiClient.post(`/api/jobs`, payload);
      setJobs((prev) => [res.data, ...prev]);
      setForm(initialForm);
    } catch (err) {
      setError("Failed to post job. Check all fields and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApply = async (jobId) => {
    setApplying(true);
    setError("");
    try {
      const res = await apiClient.post(`/api/jobs/${jobId}/apply`, applyForm);
      setApplications((prev) => [res.data, ...prev]);
      setApplyForm({ resumeUrl: "", coverLetter: "" });
      setApplyJobId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply.");
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm("Delete this job posting?");
    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      await apiClient.delete(`/api/jobs/${jobId}`);
      setJobs((prev) => prev.filter((job) => job._id !== jobId));
      setError("");
    } catch (err) {
      setError("Failed to delete job.");
    } finally {
      setDeletingId("");
    }
  };

  const startEditCompany = (company) => {
    setEditingCompanyId(company._id);
    setEditingCompanyForm({
      name: company.name || "",
      website: company.website || "",
      location: company.location || "",
      industry: company.industry || "",
      description: company.description || "",
      logoUrl: company.logoUrl || "",
    });
  };

  const cancelEditCompany = () => {
    setEditingCompanyId(null);
    setEditingCompanyForm(initialCompanyForm);
  };

  const saveCompany = async () => {
    if (!editingCompanyId) return;
    setCompanySaving(true);
    setError("");
    try {
      const res = await apiClient.put(`/api/companies/${editingCompanyId}`, editingCompanyForm);
      setCompanies((prev) =>
        prev.map((company) => (company._id === editingCompanyId ? res.data : company))
      );
      cancelEditCompany();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update company.");
    } finally {
      setCompanySaving(false);
    }
  };

  const createCompany = async (e) => {
    e.preventDefault();
    setCompanySaving(true);
    setError("");
    try {
      const res = await apiClient.post(`/api/companies`, companyForm);
      setCompanies((prev) => [res.data, ...prev]);
      setCompanyForm(initialCompanyForm);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create company.");
    } finally {
      setCompanySaving(false);
    }
  };

  const deleteCompany = async (companyId) => {
    const confirmed = window.confirm("Delete this company?");
    if (!confirmed) return;

    try {
      setCompanyDeletingId(companyId);
      await apiClient.delete(`/api/companies/${companyId}`);
      setCompanies((prev) => prev.filter((company) => company._id !== companyId));
    } catch (err) {
      setError("Failed to delete company.");
    } finally {
      setCompanyDeletingId("");
    }
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      const res = await apiClient.put(`/api/applications/${appId}`, { status });
      setApplications((prev) => prev.map((app) => (app._id === appId ? res.data : app)));
    } catch (err) {
      setError("Failed to update application.");
    }
  };

  return (
    <div className="page jobs-shell">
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
                {job.external ? (
                  <a href={job.url} target="_blank" rel="noreferrer">
                    <button>Apply External</button>
                  </a>
                ) : user.role === "student" ? (
                  <>
                    {applicationsByJobId[job._id] ? (
                      <span className="job-status">
                        Status: {applicationsByJobId[job._id]?.status || "Applied"}
                      </span>
                    ) : (
                      <button type="button" onClick={() => setApplyJobId(job._id)}>
                        Apply Now
                      </button>
                    )}
                  </>
                ) : null}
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
                {user.role === "student" && applyJobId === job._id ? (
                  <div className="apply-form">
                    <input
                      type="url"
                      placeholder="Resume URL"
                      value={applyForm.resumeUrl}
                      onChange={(e) => setApplyForm({ ...applyForm, resumeUrl: e.target.value })}
                    />
                    <textarea
                      rows="3"
                      placeholder="Cover letter (optional)"
                      value={applyForm.coverLetter}
                      onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
                    />
                    <div className="apply-actions">
                      <button type="button" onClick={() => handleApply(job._id)} disabled={applying}>
                        {applying ? "Submitting..." : "Submit Application"}
                      </button>
                      <button
                        type="button"
                        className="admin-button admin-button--ghost"
                        onClick={() => {
                          setApplyJobId(null);
                          setApplyForm({ resumeUrl: "", coverLetter: "" });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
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

      <div className="jobs-section">
        <h2>Partner Companies</h2>
        <p>Explore hiring partners and placement-ready organizations.</p>
        {companies.length === 0 ? (
          <p>No companies added yet.</p>
        ) : (
          <div className="features" style={{ justifyContent: "flex-start" }}>
            {companies.map((company) => (
              <div className="card" key={company._id}>
                <h3>{company.name}</h3>
                <p>{company.industry || "Industry not specified"}</p>
                <p>{company.location || "Location not specified"}</p>
                <p>{company.description || "No description provided."}</p>
                <a href={company.website} target="_blank" rel="noreferrer">
                  <button>Visit Website</button>
                </a>
                {user.role === "admin" ? (
                  <div style={{ marginTop: "10px" }}>
                    <button type="button" onClick={() => startEditCompany(company)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCompany(company._id)}
                      disabled={companyDeletingId === company._id}
                      style={{ marginLeft: "10px", backgroundColor: "#b42318" }}
                    >
                      {companyDeletingId === company._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {user.role === "admin" ? (
          <div className="jobs-admin-form">
            <h3>{editingCompanyId ? "Edit Company" : "Add Company"}</h3>
            <form onSubmit={editingCompanyId ? (e) => e.preventDefault() : createCompany}>
              <input
                type="text"
                placeholder="Company name"
                value={editingCompanyId ? editingCompanyForm.name : companyForm.name}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, name: e.target.value })
                    : setCompanyForm({ ...companyForm, name: e.target.value })
                }
                required
              />
              <input
                type="url"
                placeholder="Website"
                value={editingCompanyId ? editingCompanyForm.website : companyForm.website}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, website: e.target.value })
                    : setCompanyForm({ ...companyForm, website: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Location"
                value={editingCompanyId ? editingCompanyForm.location : companyForm.location}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, location: e.target.value })
                    : setCompanyForm({ ...companyForm, location: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Industry"
                value={editingCompanyId ? editingCompanyForm.industry : companyForm.industry}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, industry: e.target.value })
                    : setCompanyForm({ ...companyForm, industry: e.target.value })
                }
              />
              <textarea
                rows="3"
                placeholder="Description"
                value={editingCompanyId ? editingCompanyForm.description : companyForm.description}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, description: e.target.value })
                    : setCompanyForm({ ...companyForm, description: e.target.value })
                }
              />
              <input
                type="url"
                placeholder="Logo URL (optional)"
                value={editingCompanyId ? editingCompanyForm.logoUrl : companyForm.logoUrl}
                onChange={(e) =>
                  editingCompanyId
                    ? setEditingCompanyForm({ ...editingCompanyForm, logoUrl: e.target.value })
                    : setCompanyForm({ ...companyForm, logoUrl: e.target.value })
                }
              />
              {editingCompanyId ? (
                <div className="apply-actions">
                  <button type="button" onClick={saveCompany} disabled={companySaving}>
                    {companySaving ? "Saving..." : "Save Company"}
                  </button>
                  <button type="button" className="admin-button admin-button--ghost" onClick={cancelEditCompany}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="submit" disabled={companySaving}>
                  {companySaving ? "Saving..." : "Add Company"}
                </button>
              )}
            </form>
          </div>
        ) : null}
      </div>

      {user.role === "admin" ? (
        <div className="jobs-section">
          <h2>Applications</h2>
          {applications.length === 0 ? (
            <p>No applications yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Job</th>
                    <th>Status</th>
                    <th>Resume</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        {app.student?.name}
                        <br />
                        <small>{app.student?.email}</small>
                      </td>
                      <td>{app.job?.title}</td>
                      <td>
                        <select
                          className="admin-select"
                          value={app.status}
                          onChange={(e) => updateApplicationStatus(app._id, e.target.value)}
                        >
                          <option>Applied</option>
                          <option>Reviewed</option>
                          <option>Shortlisted</option>
                          <option>Rejected</option>
                          <option>Hired</option>
                        </select>
                      </td>
                      <td>
                        {app.resumeUrl ? (
                          <a href={app.resumeUrl} target="_blank" rel="noreferrer">
                            View
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default Jobs;
