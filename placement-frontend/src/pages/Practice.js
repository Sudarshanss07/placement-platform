import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const questionTracks = [
  {
    id: "dsa",
    title: "Data Structures",
    keywords: ["dsa", "data structures", "algorithms", "interview"],
    topics: [
      {
        name: "Arrays and Hashing",
        questions: [
          {
            id: "dsa-two-sum",
            title: "Two Sum",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/two-sum/",
          },
          {
            id: "dsa-valid-anagram",
            title: "Valid Anagram",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/valid-anagram/",
          },
          {
            id: "dsa-sparse-arrays",
            title: "Sparse Arrays",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/sparse-arrays/problem",
          },
        ],
      },
      {
        name: "Trees and Recursion",
        questions: [
          {
            id: "dsa-max-depth-tree",
            title: "Maximum Depth of Binary Tree",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
          },
          {
            id: "dsa-invert-tree",
            title: "Invert Binary Tree",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/invert-binary-tree/",
          },
          {
            id: "dsa-tree-height",
            title: "Tree: Height of a Binary Tree",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/tree-height-of-a-binary-tree/problem",
          },
        ],
      },
      {
        name: "Dynamic Programming",
        questions: [
          {
            id: "dsa-climbing-stairs",
            title: "Climbing Stairs",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/climbing-stairs/",
          },
          {
            id: "dsa-house-robber",
            title: "House Robber",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/house-robber/",
          },
          {
            id: "dsa-max-array-sum",
            title: "Max Array Sum",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/max-array-sum/problem",
          },
        ],
      },
    ],
  },
  {
    id: "java-fullstack",
    title: "Java Full Stack",
    keywords: ["java", "full stack", "spring", "backend"],
    topics: [
      {
        name: "Java Basics and OOP",
        questions: [
          {
            id: "java-pattern-syntax-checker",
            title: "Pattern Syntax Checker",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/pattern-syntax-checker/problem",
          },
          {
            id: "java-priority-queue",
            title: "Java Priority Queue",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/java-priority-queue/problem",
          },
          {
            id: "java-valid-parentheses",
            title: "Valid Parentheses",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/valid-parentheses/",
          },
        ],
      },
      {
        name: "APIs and Backend Logic",
        questions: [
          {
            id: "java-lru-cache",
            title: "LRU Cache",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/lru-cache/",
          },
          {
            id: "java-design-twitter",
            title: "Design Twitter",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/design-twitter/",
          },
          {
            id: "java-rest-api-advanced",
            title: "REST API: Contains and Sort",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/rest-api-contains-string/problem",
          },
        ],
      },
      {
        name: "System Design Foundations",
        questions: [
          {
            id: "java-consistent-hashing",
            title: "Consistent Hashing",
            difficulty: "Hard",
            platform: "GeeksforGeeks",
            url: "https://www.geeksforgeeks.org/consistent-hashing/",
          },
          {
            id: "java-rate-limiter",
            title: "Design a Rate Limiter",
            difficulty: "Hard",
            platform: "InterviewBit",
            url: "https://www.interviewbit.com/system-design/rate-limiting/",
          },
        ],
      },
    ],
  },
  {
    id: "react",
    title: "React Development",
    keywords: ["react", "frontend", "web"],
    topics: [
      {
        name: "JavaScript Fundamentals",
        questions: [
          {
            id: "react-js-array-manipulation",
            title: "JavaScript Array Manipulation",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/js10-arrays/problem",
          },
          {
            id: "react-javascript-closures",
            title: "Closures",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/js10-function/problem",
          },
          {
            id: "react-debounce",
            title: "Implement Debounce",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/debounce/",
          },
        ],
      },
      {
        name: "DOM and UI Logic",
        questions: [
          {
            id: "react-to-do-list",
            title: "Todo List",
            difficulty: "Easy",
            platform: "Frontend Mentor",
            url: "https://www.frontendmentor.io/challenges/todo-app-Su1_KokOW",
          },
          {
            id: "react-product-filter",
            title: "Product Filter and Search",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/filter-elements-from-array/",
          },
          {
            id: "react-task-scheduler",
            title: "Task Scheduler",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/task-scheduler/",
          },
        ],
      },
      {
        name: "State and Data Fetching",
        questions: [
          {
            id: "react-fetch-user-data",
            title: "Fetch and Display Data",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/react-basic-fetch/problem",
          },
          {
            id: "react-caching",
            title: "LRU Cache",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/lru-cache/",
          },
        ],
      },
    ],
  },
  {
    id: "sql",
    title: "SQL for Placements",
    keywords: ["sql", "database", "dbms", "mysql", "postgres"],
    topics: [
      {
        name: "SELECT and Filtering",
        questions: [
          {
            id: "sql-revising-select",
            title: "Revising the Select Query I",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/revising-the-select-query/problem",
          },
          {
            id: "sql-weather-observation",
            title: "Weather Observation Station 5",
            difficulty: "Easy",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/weather-observation-station-5/problem",
          },
        ],
      },
      {
        name: "Joins and Aggregation",
        questions: [
          {
            id: "sql-easy-join",
            title: "Employee Salaries",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/employee-salaries/",
          },
          {
            id: "sql-project-planning",
            title: "SQL Project Planning",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/sql-projects/problem",
          },
          {
            id: "sql-customers-orders",
            title: "Customers Who Never Order",
            difficulty: "Easy",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/customers-who-never-order/",
          },
        ],
      },
      {
        name: "Window Functions",
        questions: [
          {
            id: "sql-rank-scores",
            title: "Rank Scores",
            difficulty: "Medium",
            platform: "LeetCode",
            url: "https://leetcode.com/problems/rank-scores/",
          },
          {
            id: "sql-occupations",
            title: "The PADS",
            difficulty: "Medium",
            platform: "HackerRank",
            url: "https://www.hackerrank.com/challenges/the-pads/problem",
          },
        ],
      },
    ],
  },
];

function Practice() {
  const { user } = useAuth();
  const [solved, setSolved] = useState(() => {
    const raw = localStorage.getItem("solvedProblems");
    return raw ? JSON.parse(raw) : [];
  });
  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const normalizedSelectedCourse = (user?.course || "").trim().toLowerCase();

  const matchedTracks = useMemo(() => {
    if (!normalizedSelectedCourse) return [];
    return questionTracks.filter((track) =>
      track.keywords.some((keyword) => normalizedSelectedCourse.includes(keyword))
    );
  }, [normalizedSelectedCourse]);

  const visibleTracks = matchedTracks.length > 0 ? matchedTracks : questionTracks;

  const visibleQuestions = useMemo(
    () =>
      visibleTracks.flatMap((track) =>
        track.topics.flatMap((topic) =>
          topic.questions.map((question) => ({
            ...question,
            topic: topic.name,
            trackTitle: track.title,
          }))
        )
      ),
    [visibleTracks]
  );

  const filteredTracks = useMemo(() => {
    const text = query.trim().toLowerCase();

    return visibleTracks
      .map((track) => ({
        ...track,
        topics: track.topics
          .map((topic) => ({
            ...topic,
            questions: topic.questions.filter((question) => {
              const matchesDifficulty =
                difficultyFilter === "All" || question.difficulty === difficultyFilter;
              const matchesText =
                !text ||
                question.title.toLowerCase().includes(text) ||
                question.platform.toLowerCase().includes(text) ||
                topic.name.toLowerCase().includes(text);
              return matchesDifficulty && matchesText;
            }),
          }))
          .filter((topic) => topic.questions.length > 0),
      }))
      .filter((track) => track.topics.length > 0);
  }, [visibleTracks, query, difficultyFilter]);

  const filteredQuestionCount = useMemo(
    () => filteredTracks.flatMap((track) => track.topics.flatMap((topic) => topic.questions)).length,
    [filteredTracks]
  );

  const solvedVisibleCount = useMemo(
    () => visibleQuestions.filter((question) => solvedSet.has(question.id)).length,
    [visibleQuestions, solvedSet]
  );

  const toggleSolved = (problemId) => {
    const next = solvedSet.has(problemId)
      ? solved.filter((id) => id !== problemId)
      : [...solved, problemId];
    setSolved(next);
    localStorage.setItem("solvedProblems", JSON.stringify(next));
  };

  return (
    <div className="page">
      <h1>Coding Practice</h1>
      <p>
        Solved: {solvedVisibleCount} / {visibleQuestions.length}
      </p>
      {normalizedSelectedCourse ? (
        <p>
          Showing recommendations for: <strong>{user.course}</strong>
        </p>
      ) : (
        <p>No course selected in profile, so all question tracks are shown.</p>
      )}

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by topic, question, or platform"
        style={{ width: "100%", maxWidth: "520px", margin: "10px 0 16px", padding: "10px" }}
      />
      <select
        value={difficultyFilter}
        onChange={(e) => setDifficultyFilter(e.target.value)}
        style={{ width: "100%", maxWidth: "220px", margin: "0 0 20px", padding: "10px" }}
      >
        <option>All</option>
        <option>Easy</option>
        <option>Medium</option>
        <option>Hard</option>
      </select>

      <p>
        Visible Questions: <strong>{filteredQuestionCount}</strong>
      </p>

      {filteredTracks.length === 0 ? <p>No matching questions found.</p> : null}

      {filteredTracks.map((track) => (
        <section key={track.id} style={{ marginBottom: "26px" }}>
          <h2 style={{ marginBottom: "6px" }}>{track.title}</h2>
          {track.topics.map((topic) => (
            <div key={`${track.id}-${topic.name}`} style={{ marginBottom: "18px" }}>
              <h3 style={{ marginBottom: "10px" }}>{topic.name}</h3>
              <div className="features" style={{ justifyContent: "flex-start", padding: "0", gap: "14px" }}>
                {topic.questions.map((problem) => {
                  const isSolved = solvedSet.has(problem.id);
                  return (
                    <div className="card" key={problem.id} style={{ textAlign: "left" }}>
                      <h3>{problem.title}</h3>
                      <p>Difficulty: {problem.difficulty}</p>
                      <p>Platform: {problem.platform}</p>
                      <p style={{ marginBottom: "10px" }}>
                        <a href={problem.url} target="_blank" rel="noreferrer">
                          Open Question
                        </a>
                      </p>
                      <button onClick={() => toggleSolved(problem.id)}>
                        {isSolved ? "Mark Unsolved" : "Mark Solved"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export default Practice;
