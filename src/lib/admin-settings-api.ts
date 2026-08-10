import { api } from "./api";

export type AdminAppSettings = {
  company: {
    name: string;
    supportEmail: string;
    supportPhone: string;
    gstin: string;
    website: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
  };
  branding: {
    tagline: string;
    brandColor: string;
    logoUrl: string;
    logoName: string;
  };
  locale: {
    currency: string;
    timezone: string;
    dateFormat: string;
    language: string;
    unitSystem: string;
  };
  maps: {
    googleMapsKey: string;
    defaultMapCenter: string;
    mapZoom: string;
    enablePropertyMap: boolean;
    enableSitePicker: boolean;
  };
  listingDefaults: {
    defaultCity: string;
    featuredLimit: string;
    inquiryRoute: string;
    autoApproveAdmin: boolean;
    requireStaffVerify: boolean;
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    whatsapp: string;
  };
  updatedAt?: string;
  updatedBy?: string;
};

type Ok<T> = { success: boolean; data: T };

export const adminSettingsApi = {
  get: (token: string) => api<Ok<AdminAppSettings>>("/admin/settings", { token }),

  save: (payload: Partial<AdminAppSettings>, token: string) =>
    api<Ok<AdminAppSettings>>("/admin/settings", {
      method: "PUT",
      body: payload,
      token,
    }),
};
