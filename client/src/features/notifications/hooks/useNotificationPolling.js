import { useEffect } from "react";
import { useNotifications } from "./useNotifications";

// asks the server for the unread count now, then every minute while the tab is visible
export const useNotificationPolling = (intervalMs = 60000) => {
  const { loadUnreadCount } = useNotifications();

  useEffect(() => {
    loadUnreadCount();

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadUnreadCount();
    }, intervalMs);

    // coming back to the tab checks straight away
    const onVisible = () => {
      if (document.visibilityState === "visible") loadUnreadCount();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loadUnreadCount, intervalMs]);
};