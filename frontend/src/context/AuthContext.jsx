import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getCurrentUser, loginUser, registerUser } from "../api/authApi";

const AuthContext = createContext(null);

const readStoredUser = () => {
  const storedUser = localStorage.getItem("tripforge_user");

  if (!storedUser || storedUser === "undefined" || storedUser === "null") {
    localStorage.removeItem("tripforge_user");
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch (error) {
    localStorage.removeItem("tripforge_user");
    return null;
  }
};

const readStoredToken = () => {
  const storedToken = localStorage.getItem("tripforge_token");

  if (!storedToken || storedToken === "undefined" || storedToken === "null") {
    localStorage.removeItem("tripforge_token");
    return null;
  }

  return storedToken;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(readStoredToken);
  const [authLoading, setAuthLoading] = useState(Boolean(token));

  useEffect(() => {
    const handleForcedLogout = () => {
      setToken(null);
      setUser(null);
      setAuthLoading(false);
    };

    window.addEventListener("tripforge:logout", handleForcedLogout);

    const hydrateUser = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();
        setUser(data.user);
        localStorage.setItem("tripforge_user", JSON.stringify(data.user));
      } catch (error) {
        localStorage.removeItem("tripforge_token");
        localStorage.removeItem("tripforge_user");
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

        hydrateUser();

    return () => {
      window.removeEventListener("tripforge:logout", handleForcedLogout);
    };
  }, [token]);

const saveSession = (data) => {
  if (!data?.token || !data?.user) {
    throw new Error("Invalid authentication response");
  }

  setToken(data.token);
  setUser(data.user);
  localStorage.setItem("tripforge_token", data.token);
  localStorage.setItem("tripforge_user", JSON.stringify(data.user));
};

  const register = async (payload) => {
    const data = await registerUser(payload);
    saveSession(data);
    toast.success("Account created successfully");
    return data;
  };

  const login = async (payload) => {
    const data = await loginUser(payload);
    saveSession(data);
    toast.success("Welcome back");
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("tripforge_token");
    localStorage.removeItem("tripforge_user");
    toast.success("Logged out");
  };

  const value = useMemo(
    () => ({
      user,
      token,
      authLoading,
      isAuthenticated: Boolean(token && user),
      register,
      login,
      logout
    }),
    [user, token, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);