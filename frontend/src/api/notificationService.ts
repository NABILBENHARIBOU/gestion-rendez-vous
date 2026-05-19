import api from "./axios";

export const NOTIFICATIONS_UPDATED_EVENT = "notifications-updated";

export interface NotificationItem {
  id: number;
  rendez_vous_id: number;
  type_notif: "confirmation" | "annulation";
  message: string;
  statut_envoi: "envoye" | "echec";
  envoye_le: string;
  lu: boolean;
  lu_le: string | null;
}

export const notificationService = {
  getAll: async (): Promise<NotificationItem[]> => {
    const response = await api.get("/notifications/");
    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getSummary: async (): Promise<{ total: number; non_lues: number }> => {
    const response = await api.get("/notifications/resume/");
    return response.data;
  },

  markAsRead: async (id: number): Promise<NotificationItem> => {
    const response = await api.patch(`/notifications/${id}/marquer-comme-lue/`);
    return response.data;
  },

  markAllAsRead: async (): Promise<void> => {
    await api.patch("/notifications/marquer-tout-comme-lu/");
  },
};

export const emitNotificationsUpdated = (nonLues: number) => {
  window.dispatchEvent(
    new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
      detail: { nonLues },
    }),
  );
};

export default notificationService;
