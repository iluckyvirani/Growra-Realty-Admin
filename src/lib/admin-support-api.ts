import { api } from "./api";
import type { SupportTicket, PartnerDocument, PartnerDocStatus, TicketStatus } from "../data/mockData";

type Ok<T> = { success: boolean; data: T };

export const adminSupportApi = {
  tickets: (token: string) => api<Ok<SupportTicket[]>>("/admin/tickets", { token }),

  assignTicket: (id: string, staffId: string, token: string) =>
    api<Ok<SupportTicket>>(`/admin/tickets/${id}/assign`, {
      method: "POST",
      body: { staffId },
      token,
    }),

  updateTicketStatus: (id: string, status: TicketStatus, token: string, note?: string) =>
    api<Ok<SupportTicket>>(`/admin/tickets/${id}/status`, {
      method: "PATCH",
      body: { status, note },
      token,
    }),

  replyTicket: (id: string, text: string, token: string, author?: string) =>
    api<Ok<SupportTicket>>(`/admin/tickets/${id}/replies`, {
      method: "POST",
      body: { text, author, authorType: "Admin" },
      token,
    }),

  noteTicket: (id: string, text: string, token: string, author?: string) =>
    api<Ok<SupportTicket>>(`/admin/tickets/${id}/notes`, {
      method: "POST",
      body: { text, author },
      token,
    }),

  users: (token: string, role?: string) => {
    const qs = role ? `?role=${encodeURIComponent(role)}` : "";
    return api<Ok<Record<string, unknown>[]>>(`/admin/users${qs}`, { token });
  },

  getUser: (id: string, token: string) =>
    api<Ok<Record<string, unknown>>>(`/admin/users/${id}`, { token }),

  loginHistory: (id: string, token: string) =>
    api<
      Ok<{
        lastLoginAt: string | null;
        history: Array<{
          id: string;
          loggedAt: string;
          source: string;
          ip: string | null;
          userAgent: string | null;
        }>;
      }>
    >(`/admin/users/${id}/login-history`, { token }),

  createUser: (
    payload: {
      name: string;
      email: string;
      phone?: string;
      role: "BUYER" | "OWNER" | "BROKER" | "STAFF" | "ADMIN";
      password?: string;
    },
    token: string,
  ) =>
    api<Ok<Record<string, unknown>>>("/admin/users", {
      method: "POST",
      body: payload,
      token,
    }),

  setUserStatus: (id: string, status: "Active" | "Blocked", token: string, reason?: string) =>
    api<Ok<Record<string, unknown>>>(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: { status, reason },
      token,
    }),

  reviewKyc: (id: string, status: PartnerDocStatus, token: string, note?: string) =>
    api<Ok<PartnerDocument>>(`/admin/users/kyc/${id}`, {
      method: "PATCH",
      body: { status, note },
      token,
    }),

  pendingKyc: (token: string) =>
    api<Ok<Array<PartnerDocument & { userId: string; userName?: string; userRole?: string }>>>(
      "/admin/users/kyc/pending",
      { token },
    ),
};
