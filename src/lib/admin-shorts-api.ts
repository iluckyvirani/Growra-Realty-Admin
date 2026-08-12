import { api } from "./api";

export type AdminShort = {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  propertyId: string | null;
  propertySlug: string | null;
  propertyTitle: string | null;
  propertyLocation: string | null;
  published: boolean;
  sortOrder: number;
  views: number;
  createdAt: string;
  updatedAt: string;
};

type Ok<T> = { success: boolean; data: T };

export const adminShortsApi = {
  list: (token: string) => api<Ok<AdminShort[]>>("/admin/shorts", { token }),

  create: (
    payload: {
      title: string;
      description?: string;
      videoUrl: string;
      thumbnailUrl?: string | null;
      propertyId?: string | null;
      published?: boolean;
      sortOrder?: number;
    },
    token: string,
  ) => api<Ok<AdminShort>>("/admin/shorts", { method: "POST", body: payload, token }),

  update: (
    id: string,
    payload: Partial<{
      title: string;
      description: string | null;
      videoUrl: string;
      thumbnailUrl: string | null;
      propertyId: string | null;
      published: boolean;
      sortOrder: number;
    }>,
    token: string,
  ) => api<Ok<AdminShort>>(`/admin/shorts/${id}`, { method: "PATCH", body: payload, token }),

  remove: (id: string, token: string) =>
    api<Ok<{ id: string }>>(`/admin/shorts/${id}`, { method: "DELETE", token }),
};
