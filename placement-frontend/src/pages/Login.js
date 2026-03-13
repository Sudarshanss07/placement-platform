import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "admin", label: "Admin" },
];

function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = useMemo(() => {
    const roleParam = searchParams.get("role");
    return roleParam === "admin" ? "admin" : "student";
  }, [searchParams]);

  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  if (loading) return <p>Checking session...</p>;
  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const nextUser = await login({ ...form, role });
      navigate(nextUser.role === "admin" ? "/admin/dashboard" : "/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const onRoleChange = (nextRole) => {
    setRole(nextRole);
    setSearchParams({ role: nextRole });
    setError("");
  };

  return (
    <div className="auth-wrap">
      <h1>Login</h1>
      <div className="role-toggle">
        {ROLE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={role === option.value ? "role-btn role-btn--active" : "role-btn"}
            onClick={() => onRoleChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="auth-card">
        <input
          type="email"
          placeholder={`${role === "admin" ? "Admin" : "Student"} email`}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {error ? <p style={{ color: "crimson" }}>{error}</p> : null}
        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>
      </form>

      {role === "student" ? (
        <p>
          New student? <Link to="/signup">Create account</Link>
        </p>
      ) : null}
      <p>
        Need help? Contact admin for access.
      </p>
    </div>
  );
}

export default Login;
