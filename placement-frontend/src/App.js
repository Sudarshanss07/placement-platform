import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import NoticeBar from "./components/NoticeBar";

import Home from "./pages/Home";
import Courses from "./pages/Courses";
import Practice from "./pages/Practice";
import LiveClasses from "./pages/LiveClasses";
import Jobs from "./pages/Jobs";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import AdminDashboard from "./pages/AdminDashboard";
import Community from "./pages/Community";
import Login from "./pages/Login";
import SignupStudent from "./pages/SignupStudent";

import "./styles/style.css";

function CourseRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p>Checking session...</p>;
  if (!user) return <Navigate to="/login?role=student" replace />;
  if (user.role === "student") return <Navigate to="/student/courses" replace />;

  return <Navigate to="/admin/courses" replace />;
}

function App() {
  return (
    <>
      <Navbar />
      <NoticeBar />

      <div style={{ padding: "20px" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login/student" element={<Navigate to="/login?role=student" replace />} />
          <Route path="/login/admin" element={<Navigate to="/login?role=admin" replace />} />
          <Route path="/signup" element={<SignupStudent />} />
          <Route path="/courses" element={<CourseRedirect />} />
          <Route path="/student/course" element={<Navigate to="/student/courses" replace />} />

          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Courses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/practice"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Practice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/live-classes"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <LiveClasses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/jobs"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Jobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/community"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Community />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Students />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Courses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/live-classes"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <LiveClasses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Jobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/community"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Community />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Students />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
}

export default App;
