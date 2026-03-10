import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";
import { useAuth } from "../context/AuthContext";

const fallbackCourses = [
  {
    id: "full-stack-development",
    title: "Full Stack Development",
    desc: "Backend APIs, database integration and frontend application delivery.",
    keywords: ["full stack", "backend", "frontend", "development"],
    youtubeLinks: [
      {
        label: "Apna College - Java Placement Course",
        url: "https://www.youtube.com/playlist?list=PLfqMhTWNBTe3LtFWcvwpqTkUSlB32kJop",
      },
      {
        label: "Telusko - Spring Boot Microservices",
        url: "https://www.youtube.com/playlist?list=PLsyeobzWxl7oA8QOlMtQsRT_I7Rx2hoX4",
      },
    ],
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    desc: "Arrays, trees, graphs and interview problem-solving patterns.",
    keywords: ["dsa", "data structures", "algorithms", "interview"],
    youtubeLinks: [
      {
        label: "CodeHelp - DSA Placement Series",
        url: "https://www.youtube.com/playlist?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA",
      },
      {
        label: "Apna College - C++ DSA Course",
        url: "https://www.youtube.com/playlist?list=PLfqMhTWNBTe0b2nM6JHVCnAkhQRGiZMSJ",
      },
    ],
  },
  {
    id: "sql",
    title: "SQL",
    desc: "Queries, joins, normalization and performance basics for placements.",
    keywords: ["sql", "database", "dbms", "mysql", "postgres"],
    youtubeLinks: [
      {
        label: "Kudvenkat - SQL Server Tutorial",
        url: "https://www.youtube.com/playlist?list=PL08903FB7ACA1C2FB",
      },
      {
        label: "Programming with Mosh - SQL Tutorial Series",
        url: "https://www.youtube.com/playlist?list=PLTjRvDozrdlyjm_nKyYt4b5C1ZXAqQ2Ok",
      },
    ],
  },
  {
    id: "frontend-html",
    title: "Frontend HTML",
    desc: "HTML fundamentals, semantic tags, forms and accessibility basics.",
    keywords: ["html", "frontend", "web"],
    youtubeLinks: [
      {
        label: "FreeCodeCamp - HTML Full Course",
        url: "https://www.youtube.com/watch?v=pQN-pnXPaVg",
      },
    ],
  },
  {
    id: "frontend-css",
    title: "Frontend CSS",
    desc: "Layouts, flexbox, grid, responsive design and modern CSS patterns.",
    keywords: ["css", "frontend", "web"],
    youtubeLinks: [
      {
        label: "freeCodeCamp - CSS Full Course",
        url: "https://www.youtube.com/watch?v=OXGznpKZ_sA",
      },
    ],
  },
  {
    id: "frontend-javascript",
    title: "Frontend JavaScript",
    desc: "Core JavaScript for DOM, events, API calls and UI interactivity.",
    keywords: ["javascript", "js", "frontend", "web"],
    youtubeLinks: [
      {
        label: "JavaScript Full Course",
        url: "https://www.youtube.com/watch?v=PkZNo7MFNFg",
      },
    ],
  },
  {
    id: "react",
    title: "React Development",
    desc: "Modern React, routing and state management.",
    keywords: ["react", "frontend", "web"],
    youtubeLinks: [
      {
        label: "CodeWithHarry - Complete React Course",
        url: "https://www.youtube.com/playlist?list=PLu0W_9lII9agx66oZnT6IyhcMIbUMNMdt",
      },
      {
        label: "Codevolution - React JS Tutorial",
        url: "https://www.youtube.com/playlist?list=PLC3y8-rFHvwgg3vaYJgHGnModB54rxOk3",
      },
    ],
  },
];

const initialForm = {
  title: "",
  desc: "",
  keywords: "",
  resourceLabel: "",
  resourceUrl: "",
};

function normalizeCourse(course) {
  return {
    id: course._id || course.id,
    title: course.title || "Untitled Course",
    desc: course.desc || "",
    keywords: Array.isArray(course.keywords) ? course.keywords : [],
    youtubeLinks: Array.isArray(course.youtubeLinks) ? course.youtubeLinks : [],
  };
}

function Courses() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const [enrolled, setEnrolled] = useState(() => {
    const raw = localStorage.getItem("enrolledCourses");
    return raw ? JSON.parse(raw) : [];
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/courses`, { withCredentials: true });
      const normalized = Array.isArray(res.data) ? res.data.map(normalizeCourse) : [];
      setCourses(normalized);
      setError("");
    } catch (err) {
      setError("Could not load courses from server. Showing default tracks.");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const catalog = courses.length > 0 ? courses : fallbackCourses;
  const enrolledSet = useMemo(() => new Set(enrolled), [enrolled]);
  const normalizedSelectedCourse = (user?.course || "").trim().toLowerCase();

  const matchedCourses = useMemo(() => {
    if (!normalizedSelectedCourse) return [];

    return catalog.filter((course) => {
      const keywordMatches = course.keywords.some((keyword) =>
        normalizedSelectedCourse.includes(String(keyword).toLowerCase())
      );
      const titleMatch = course.title.toLowerCase().includes(normalizedSelectedCourse);
      return keywordMatches || titleMatch;
    });
  }, [catalog, normalizedSelectedCourse]);

  const visibleCourses = !isAdmin && matchedCourses.length > 0 ? matchedCourses : catalog;

  const toggleEnroll = (courseId) => {
    const next = enrolledSet.has(courseId)
      ? enrolled.filter((id) => id !== courseId)
      : [...enrolled, courseId];

    setEnrolled(next);
    localStorage.setItem("enrolledCourses", JSON.stringify(next));
  };

  const createCourse = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        title: form.title,
        desc: form.desc,
        keywords: form.keywords
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        youtubeLinks:
          form.resourceLabel.trim() && form.resourceUrl.trim()
            ? [{ label: form.resourceLabel.trim(), url: form.resourceUrl.trim() }]
            : [],
      };

      const res = await axios.post(`${API_BASE_URL}/api/courses`, payload, { withCredentials: true });
      setCourses((prev) => [normalizeCourse(res.data), ...prev]);
      setForm(initialForm);
      setError("");
    } catch (err) {
      setError("Could not create course.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Courses</h1>
      <p>
        {isAdmin
          ? "Manage the course catalog for students."
          : "Select courses and use YouTube resources based on your selected course."}
      </p>

      {!isAdmin &&
        (normalizedSelectedCourse ? (
          <p>
            Showing recommendations for: <strong>{user.course}</strong>
          </p>
        ) : (
          <p>No course selected in profile, so all learning tracks are shown.</p>
        ))}

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {loading ? <p>Loading courses...</p> : null}

      {!loading && (
        <div className="features">
          {visibleCourses.map((course) => {
            const isEnrolled = enrolledSet.has(course.id);

            return (
              <div className="card" key={course.id}>
                <h3>{course.title}</h3>
                <p>{course.desc}</p>
                <p style={{ marginBottom: "8px", fontWeight: 600 }}>YouTube Resources:</p>
                {course.youtubeLinks.length ? (
                  course.youtubeLinks.map((resource, index) => (
                    <p key={`${course.id}-${resource.label}-${index}`} style={{ margin: "4px 0" }}>
                      <a href={resource.url} target="_blank" rel="noreferrer">
                        {resource.label}
                      </a>
                    </p>
                  ))
                ) : (
                  <p>No resources added yet.</p>
                )}

                {!isAdmin ? (
                  <button onClick={() => toggleEnroll(course.id)}>
                    {isEnrolled ? "Unenroll" : "Start Course"}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {isAdmin ? (
        <div style={{ marginTop: "24px", maxWidth: "560px" }}>
          <h3>Add Course</h3>
          <form onSubmit={createCourse}>
            <input
              type="text"
              placeholder="Course title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <textarea
              placeholder="Course description"
              value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })}
              required
              rows={3}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="Keywords (comma separated)"
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="text"
              placeholder="YouTube label (optional)"
              value={form.resourceLabel}
              onChange={(e) => setForm({ ...form, resourceLabel: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <input
              type="url"
              placeholder="YouTube URL (optional)"
              value={form.resourceUrl}
              onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })}
              style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Course"}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default Courses;
