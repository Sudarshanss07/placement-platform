import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/login?role=student");
  };

  return (
    <nav>
      <Link to="/">Home</Link>

      {!user ? (
        <>
          <Link to="/login?role=student">Login</Link>
          <Link to="/signup">Student Signup</Link>
          <Link to="/login?role=admin">Admin Login</Link>
        </>
      ) : user.role === "student" ? (
        <>
          <Link to="/student/dashboard">Dashboard</Link>
          <Link to="/student/courses">Courses</Link>
          <Link to="/student/practice">Practice</Link>
          <Link to="/student/live-classes">Live Classes</Link>
          <Link to="/student/jobs">Jobs</Link>
          <Link to="/student/community">Community</Link>
          <Link to="/student/profile">My Profile</Link>
          <button onClick={onLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/admin/dashboard">Admin Dashboard</Link>
          <Link to="/admin/students">Manage Students</Link>
          <Link to="/admin/courses">Manage Courses</Link>
          <Link to="/admin/live-classes">Manage Classes</Link>
          <Link to="/admin/jobs">Manage Jobs</Link>
          <Link to="/admin/community">Manage Community</Link>
          <button onClick={onLogout}>Logout</button>
        </>
      )}
    </nav>
  );
}

export default Navbar;
