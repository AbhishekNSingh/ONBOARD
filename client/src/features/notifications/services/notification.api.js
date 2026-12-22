import api from "../../shared/services/axiosInstance";
import { cleanParams } from "../../shared/utils/params";

export const getNotifications = async (params) =>
  (await api.get("/notifications", { params: cleanParams(params) })).data;

export const getUnreadCount = async () =>
  (await api.get("/notifications/unread-count")).data;

export const readNotification = async (id) =>
  (await api.patch(`/notifications/${id}/read`)).data;

export const readAllNotifications = async () =>
  (await api.patch("/notifications/read-all")).data;