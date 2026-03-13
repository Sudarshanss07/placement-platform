import { useAuth } from "../context/AuthContext";

function NoticeBar() {
  const { notice, setNotice } = useAuth();

  if (!notice) return null;

  return (
    <div
      style={{
        background: "#fff4d6",
        color: "#6b4b00",
        padding: "12px 16px",
        borderBottom: "1px solid #f0d48a",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
      }}
    >
      <span>{notice}</span>
      <button
        onClick={() => setNotice(null)}
        style={{
          background: "transparent",
          border: "1px solid #d8b45b",
          color: "#6b4b00",
          padding: "4px 10px",
          cursor: "pointer",
        }}
      >
        Dismiss
      </button>
    </div>
  );
}

export default NoticeBar;
