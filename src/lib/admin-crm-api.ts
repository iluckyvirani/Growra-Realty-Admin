import { api } from "./api";
import type { PropertyInquiry, SiteVisit, SiteVisitStatus } from "../data/mockData";

type Ok<T> = { success: boolean; data: T; counts?: Record<string, number> };

export const adminCrmApi = {
  inquiries: (token: string) =>
    api<Ok<PropertyInquiry[]>>("/admin/inquiries", { token }),

  assignInquiry: (id: string, staffId: string, token: string) =>
    api<Ok<PropertyInquiry>>(`/admin/inquiries/${id}/assign`, {
      method: "POST",
      body: { staffId },
      token,
    }),

  updateInquiryStatus: (id: string, status: string, token: string, note?: string) =>
    api<Ok<PropertyInquiry>>(`/admin/inquiries/${id}/status`, {
      method: "PATCH",
      body: { status, note },
      token,
    }),

  addInquiryLog: (id: string, text: string, token: string, author?: string) =>
    api<Ok<PropertyInquiry>>(`/admin/inquiries/${id}/logs`, {
      method: "POST",
      body: { text, author },
      token,
    }),

  visits: (token: string) => api<Ok<SiteVisit[]>>("/admin/visits", { token }),

  createVisit: (payload: Record<string, unknown>, token: string) =>
    api<Ok<SiteVisit>>("/admin/visits", { method: "POST", body: payload, token }),

  updateVisitStatus: (
    id: string,
    status: SiteVisitStatus,
    token: string,
    outcomeNote?: string,
  ) =>
    api<Ok<SiteVisit>>(`/admin/visits/${id}/status`, {
      method: "PATCH",
      body: { status, outcomeNote },
      token,
    }),

  rescheduleVisit: (
    id: string,
    date: string,
    time: string,
    token: string,
    note?: string,
  ) =>
    api<Ok<SiteVisit>>(`/admin/visits/${id}/reschedule`, {
      method: "POST",
      body: { date, time, note },
      token,
    }),

  dashboardStats: (token: string) =>
    api<{
      success: boolean;
      data: {
        properties: { total: number; pending: number; live: number };
        inquiries: {
          total: number;
          newLead: number;
          open: number;
          unassigned: number;
          won: number;
          pipeline: Record<string, number>;
        };
        visits: { upcoming: number; today: number };
      };
    }>("/admin/dashboard/stats", { token }),
};
