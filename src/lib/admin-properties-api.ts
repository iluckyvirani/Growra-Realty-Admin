import { api } from "./api";
import type { PropertyAvailability, PropertyItem, StaffMember } from "../data/mockData";

type Ok<T> = { success: boolean; data: T; counts?: { total: number; pending: number; live: number } };

export const adminPropertiesApi = {
  list: (
    token: string,
    params?: { q?: string; availability?: string; city?: string; listedBy?: "growra" | "partner" },
  ) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.availability) qs.set("availability", params.availability);
    if (params?.city) qs.set("city", params.city);
    if (params?.listedBy) qs.set("listedBy", params.listedBy);
    const suffix = qs.toString() ? `?${qs}` : "";
    return api<Ok<PropertyItem[]>>(`/admin/properties${suffix}`, { token });
  },

  get: (id: string, token: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}`, { token }),

  create: (payload: Record<string, unknown>, token: string) =>
    api<Ok<PropertyItem>>("/admin/properties", { method: "POST", body: payload, token }),

  approve: (id: string, token: string, note?: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/approve`, {
      method: "POST",
      body: { note },
      token,
    }),

  reject: (id: string, token: string, note: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/reject`, {
      method: "POST",
      body: { note },
      token,
    }),

  setAvailability: (id: string, availability: PropertyAvailability, token: string, note?: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/availability`, {
      method: "PATCH",
      body: { availability, note },
      token,
    }),

  toggleFeatured: (id: string, token: string, featured?: boolean) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/featured`, {
      method: "POST",
      body: featured === undefined ? {} : { featured },
      token,
    }),

  assign: (id: string, staffId: string, token: string, note?: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/assign`, {
      method: "POST",
      body: { staffId, note },
      token,
    }),

  completeAssignment: (id: string, token: string, note?: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/complete-assignment`, {
      method: "POST",
      body: { note },
      token,
    }),

  addActivity: (id: string, token: string, action: string, detail: string, author?: string) =>
    api<Ok<PropertyItem>>(`/admin/properties/${id}/activity`, {
      method: "POST",
      body: { action, detail, author },
      token,
    }),

  staff: (token: string) => api<Ok<StaffMember[]>>("/admin/properties/staff", { token }),
};
