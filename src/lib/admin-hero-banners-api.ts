import { api } from "./api";

export type AdminHeroBanner = {
  id: string;
  title: string;
  note: string;
  linkUrl: string;
  imageUrl: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

type Ok<T> = { success: boolean; data: T };

export const adminHeroBannersApi = {
  list: (token: string) => api<Ok<AdminHeroBanner[]>>("/admin/hero-banners", { token }),

  create: (
    payload: {
      title?: string | null;
      note?: string | null;
      linkUrl?: string | null;
      imageUrl: string;
      published?: boolean;
      sortOrder?: number;
    },
    token: string,
  ) => api<Ok<AdminHeroBanner>>("/admin/hero-banners", { method: "POST", body: payload, token }),

  update: (
    id: string,
    payload: {
      title?: string | null;
      note?: string | null;
      linkUrl?: string | null;
      imageUrl?: string;
      published?: boolean;
      sortOrder?: number;
    },
    token: string,
  ) =>
    api<Ok<AdminHeroBanner>>(`/admin/hero-banners/${id}`, {
      method: "PATCH",
      body: payload,
      token,
    }),

  remove: (id: string, token: string) =>
    api<Ok<{ id: string }>>(`/admin/hero-banners/${id}`, { method: "DELETE", token }),
};
