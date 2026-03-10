import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const results = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/students/me`, { withCredentials: true }),
        axios.get(`${API_BASE_URL}/api/classes`, { withCredentials: true }),
        axios.get(`${API_BASE_URL}/api/jobs`, { withCredentials: true }),
      ]);

      if (results[0].status === "fulfilled") setProfile(results[0].value.data);
      if (results[1].status === "fulfilled") setClasses(results[1].value.data);
      if (results[2].status === "fulfilled") setJobs(results[2].value.data);

      if (results.some((item) => item.status === "rejected")) {
        setError("Some dashboard data could not be loaded. Check backend connection.");
      }

      setLoading(false);
    };

    loadDashboard();
  }, []);

  const completedClasses = useMemo(() => {
    return classes.filter((item) => item.status?.toLowerCase() === "completed").length;
  }, [classes]);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div className="page">
      <h1>Student Dashboard</h1>
      {error ? <p style={{ color: "crimson" }}>{error}</p> : null}

      <div className="features">
        <div className="card">
          <h3>Welcome</h3>
          <p>{profile?.name || user?.name}</p>
        </div>

        <div className="card">
          <h3>Live Classes</h3>
          <p>{classes.length}</p>
        </div>

        <div className="card">
          <h3>Jobs Available</h3>
          <p>{jobs.length}</p>
        </div>

        <div className="card">
          <h3>Classes Completed</h3>
          <p>{completedClasses}</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
