import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div>
      <div className="hero">
        <h1>Become Job Ready</h1>
        <p>Learn. Practice. Get Placed.</p>
        <button
          onClick={() =>
            navigate(user ? (user.role === "admin" ? "/admin/dashboard" : "/student/dashboard") : "/signup")
          }
        >
          {user ? "Go to Dashboard" : "Start Learning"}
        </button>
      </div>

      <div className="features">
        <div className="card">
          <h3>Structured Courses</h3>
          <p>Learn full stack, Java and DSA from scratch.</p>
        </div>

        <div className="card">
          <h3>Coding Practice</h3>
          <p>Improve skills with real interview problems.</p>
        </div>

        <div className="card">
          <h3>Placement Support</h3>
          <p>Resume building and mock interviews.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
