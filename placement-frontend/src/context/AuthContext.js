import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient, { setAuthToken, setUnauthorizedHandler } from "../lib/apiClient";

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = "auth_token";
const STORAGE_USER_KEY = "auth_user";

function AuthProvider({ children }) {
  const navigate = useNavigate();
  const storedUser = useMemo(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }, []);
  const [user, setUser] = useState(storedUser);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const clearSession = () => {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      setAuthToken(null);
      setUser(null);
      setNotice(null);
    };

    const handleUnauthorized = () => {
      const roleHint = user?.role === "admin" ? "admin" : "student";
      clearSession();
      setNotice("Your session expired. Please log in again.");
      navigate(`/login?role=${roleHint}`, { replace: true });
    };

    setUnauthorizedHandler(handleUnauthorized);

    const loadSession = async () => {
      const token = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      setAuthToken(token);
      try {
        const res = await apiClient.get("/api/auth/me");
        const nextUser = res.data.user;
        setUser(nextUser);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      } catch (error) {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    loadSession();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [navigate]);

  const login = async ({ email, password, role }) => {
    const res = await apiClient.post("/api/auth/login", { email, password, role });
    const { user: nextUser, token } = res.data || {};

    if (token) {
      localStorage.setItem(STORAGE_TOKEN_KEY, token);
      setAuthToken(token);
    } else {
      setAuthToken(null);
    }

    if (nextUser) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      setNotice(null);
      return nextUser;
    }

    throw new Error("Login response missing user data");
  };

  const signupStudent = async ({ name, email, password, course }) => {
    await apiClient.post("/api/auth/register-student", {
      name,
      email,
      password,
      course,
    });
  };

  const logout = async () => {
    const clearSession = () => {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      setAuthToken(null);
      setUser(null);
    };

    try {
      await apiClient.post("/api/auth/logout", {});
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signupStudent, logout, setUser, notice, setNotice }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export { AuthProvider, useAuth };
