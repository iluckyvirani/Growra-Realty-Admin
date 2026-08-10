import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "../lib/api";
import type { StaffMember } from "../data/mockData";

export type AdminLoginRole = "super_admin" | "staff";

export interface AdminSession {
  role: AdminLoginRole;
  name: string;
  email: string;
  token: string;
  userId?: string;
  staffId?: string;
  staff?: StaffMember;
}

interface AuthContextType {
  session: AdminSession | null;
  isAuthenticated: boolean;
  isStaff: boolean;
  isSuperAdmin: boolean;
  loginAsSuperAdmin: (email: string, name?: string) => void;
  loginAsStaff: (staff: StaffMember) => void;
  loginWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const STORAGE_KEY = "growra_admin_session";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function loadSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed.token) return null;
    if (parsed.role === "staff" && parsed.userId) {
      return {
        ...parsed,
        staffId: parsed.userId,
        staff: {
          id: parsed.userId,
          name: parsed.name,
          email: parsed.email,
          phone: parsed.staff?.phone || "",
          role: "Staff",
          department: parsed.staff?.department || "Properties Verification",
          activePropertiesAssigned: parsed.staff?.activePropertiesAssigned ?? 0,
          activeInquiriesAssigned: parsed.staff?.activeInquiriesAssigned ?? 0,
          status: "Active",
        },
      };
    }
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(() => loadSession());

  useEffect(() => {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  }, [session]);

  // Validate token on boot
  useEffect(() => {
    if (!session?.token) return;
    api<{
      success: boolean;
      user: { id: string; name: string | null; email: string | null; panelRole: string };
    }>("/admin/auth/me", { token: session.token })
      .then((res) => {
        setSession((prev) =>
          prev
            ? {
                ...prev,
                userId: res.user.id,
                name: res.user.name || prev.name,
                email: res.user.email || prev.email,
                role: res.user.panelRole === "staff" ? "staff" : "super_admin",
                staffId: res.user.panelRole === "staff" ? res.user.id : undefined,
                staff:
                  res.user.panelRole === "staff"
                    ? {
                        id: res.user.id,
                        name: res.user.name || prev.name,
                        email: res.user.email || prev.email,
                        phone: prev.staff?.phone || "",
                        role: "Staff",
                        department: prev.staff?.department || "Properties Verification",
                        activePropertiesAssigned: prev.staff?.activePropertiesAssigned ?? 0,
                        activeInquiriesAssigned: prev.staff?.activeInquiriesAssigned ?? 0,
                        status: "Active",
                      }
                    : undefined,
              }
            : prev,
        );
      })
      .catch(() => setSession(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: "Enter email and password." };
    }
    try {
      const res = await api<{
        success: boolean;
        token: string;
        user: {
          id: string;
          name: string | null;
          email: string | null;
          panelRole: "super_admin" | "staff";
        };
      }>("/admin/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });

      const panelRole = res.user.panelRole === "staff" ? "staff" : "super_admin";

      setSession({
        role: panelRole,
        token: res.token,
        userId: res.user.id,
        name: res.user.name || (panelRole === "staff" ? "Staff" : "Super Admin"),
        email: res.user.email || email.trim(),
        staffId: panelRole === "staff" ? res.user.id : undefined,
        staff:
          panelRole === "staff"
            ? {
                id: res.user.id,
                name: res.user.name || "Staff",
                email: res.user.email || email.trim(),
                phone: "",
                role: "Staff",
                department: "Properties Verification",
                activePropertiesAssigned: 0,
                activeInquiriesAssigned: 0,
                status: "Active",
              }
            : undefined,
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof ApiError ? err.message : "Login failed",
      };
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      session,
      isAuthenticated: !!session?.token,
      isStaff: session?.role === "staff",
      isSuperAdmin: session?.role === "super_admin",
      loginAsSuperAdmin: (email, _name) => {
        void loginWithEmail(email, "admin123");
      },
      loginAsStaff: (_staff) => {
        void loginWithEmail("staff@growra.com", "staff123");
      },
      loginWithEmail,
      logout: () => setSession(null),
    }),
    [session, loginWithEmail],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
