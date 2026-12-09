import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ROLE_LABEL } from "@/lib/config";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, user: null });

  const refresh = useCallback(async () => {
    const hasToken = typeof window !== "undefined" && (localStorage.getItem("base44_access_token") || localStorage.getItem("token"));
    if (!hasToken) return setState({ loading: false, user: null });
    try {
      const me = await base44.auth.me();
      setState({ loading: false, user: me ? { ...me, roleLabel: ROLE_LABEL[me.role] || me.role } : null });
    } catch {
      setState({ loading: false, user: null });
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem("base44_access_token");
      localStorage.removeItem("token");
    } catch { /* ignore */ }
    window.location.href = "/login";
  }, []);

  const role = state.user?.role;
  const value = {
    ...state,
    role,
    isAdmin: role === "admin",
    isStaff: role === "admin" || role === "teacher",
    refresh,
    logout,
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
