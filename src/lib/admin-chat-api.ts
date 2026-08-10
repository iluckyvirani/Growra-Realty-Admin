import { api } from "./api";
import type {
  AdminNotification,
  LiveChatThread,
  NotificationChannelPrefs,
  LiveChatMessage,
} from "../data/mockData";

type Ok<T> = { success: boolean; data: T };

export const adminChatApi = {
  threads: (token: string) => api<Ok<LiveChatThread[]>>("/admin/chat/threads", { token }),

  thread: (id: string, token: string) =>
    api<Ok<LiveChatThread>>(`/admin/chat/threads/${id}`, { token }),

  reply: (id: string, text: string, token: string) =>
    api<Ok<{ message: LiveChatMessage; thread: LiveChatThread }>>(
      `/admin/chat/threads/${id}/messages`,
      { method: "POST", body: { text }, token },
    ),

  markRead: (id: string, token: string) =>
    api<Ok<LiveChatThread>>(`/admin/chat/threads/${id}/read`, {
      method: "POST",
      token,
    }),

  updateStatus: (id: string, status: LiveChatThread["status"], token: string) =>
    api<Ok<LiveChatThread>>(`/admin/chat/threads/${id}`, {
      method: "PATCH",
      body: { status },
      token,
    }),
};

export const adminNotificationsApi = {
  list: (token: string) => api<Ok<AdminNotification[]>>("/admin/notifications", { token }),

  markRead: (id: string, token: string) =>
    api<Ok<AdminNotification>>(`/admin/notifications/${id}/read`, {
      method: "POST",
      token,
    }),

  markAllRead: (token: string) =>
    api<Ok<AdminNotification[]>>("/admin/notifications/read-all", {
      method: "POST",
      token,
    }),

  prefs: (token: string) =>
    api<Ok<NotificationChannelPrefs>>("/admin/notifications/prefs", { token }),

  updatePrefs: (payload: Partial<NotificationChannelPrefs>, token: string) =>
    api<Ok<NotificationChannelPrefs>>("/admin/notifications/prefs", {
      method: "PUT",
      body: payload,
      token,
    }),
};
