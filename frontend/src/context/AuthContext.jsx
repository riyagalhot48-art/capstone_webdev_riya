import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read("tb_user"));

  const saveSession = (data) => {
    localStorage.setItem("tb_access", data.accessToken);
    localStorage.setItem("tb_refresh", data.refreshToken);
    localStorage.setItem("tb_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const clearSession = () => {
    ["tb_access", "tb_refresh", "tb_user"].forEach((k) => localStorage.removeItem(k));
    setUser(null);
  };

  const raw = (path, { method = "GET", body, token } = {}) =>
    fetch("/api" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  const parse = async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
  };

  // fetch wrapper: attaches the access token and silently refreshes it once on 401
  const api = useCallback(async (path, opts = {}) => {
    let res = await raw(path, { ...opts, token: localStorage.getItem("tb_access") });
    if (res.status === 401 && localStorage.getItem("tb_refresh")) {
      const r = await raw("/auth/refresh", { method: "POST", body: { refreshToken: localStorage.getItem("tb_refresh") } });
      if (r.ok) {
        saveSession(await r.json());
        res = await raw(path, { ...opts, token: localStorage.getItem("tb_access") });
      } else {
        clearSession();
        throw new Error("Session expired. Please log in again.");
      }
    }
    return parse(res);
    // eslint-disable-next-line
  }, []);

  const login = async (email, password) => saveSession(await parse(await raw("/auth/login", { method: "POST", body: { email, password } })));
  const register = async (form) => saveSession(await parse(await raw("/auth/register", { method: "POST", body: form })));
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    clearSession();
  };

  return <AuthContext.Provider value={{ user, api, login, register, logout }}>{children}</AuthContext.Provider>;
}
