import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Checking session...</p>;
  if (!user) {
    const roleHint = allowedRoles?.length === 1 ? allowedRoles[0] : "student";
    return <Navigate to={`/login?role=${roleHint}`} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
  }

  return children;
}

export default ProtectedRoute;
