import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "./useNotifications";

// what happens when you click a notification: mark it read, then go to its page
export const useOpenNotification = () => {
  const navigate = useNavigate();
  const { readOne } = useNotifications();

  return useCallback(
    (notification) => {
      if (!notification.read) readOne(notification._id);

      // only follow links that stay inside the app
      const { link } = notification;
      if (typeof link === "string" && link.startsWith("/") && !link.startsWith("//")) {
        navigate(link);
      }
    },
    [navigate, readOne]
  );
};