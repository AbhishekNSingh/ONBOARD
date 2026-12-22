import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import { useNotificationPolling } from "../hooks/useNotificationPolling";
import { useOpenNotification } from "../hooks/useOpenNotification";
import NotificationItem from "./NotificationItem";
import Skeleton from "../../shared/components/Skeleton";

const NotificationBell = () => {
  const { user } = useAuth();
  const { unreadCount, recent, recentLoading, loadRecent, readAll } = useNotifications();
  const openNotification = useOpenNotification();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useNotificationPolling();

  // while the panel is open: load the latest, close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    loadRecent();

    const onClick = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, loadRecent]);

  const select = (notification) => {
    openNotification(notification);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-soft hover:text-ink"
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-on-primary">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          aria-label="Notifications"
          className="absolute right-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line bg-card"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Notifications</h2>
            <button
              type="button"
              onClick={readAll}
              disabled={unreadCount === 0}
              className="text-xs font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline"
            >
              Mark all read
            </button>
          </div>

          <div className="max-h-96 divide-y divide-line overflow-y-auto">
            {recentLoading && recent.length === 0 ? (
              <div className="flex flex-col gap-3 p-4">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-12 w-full" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-muted">
                You're all caught up.
              </p>
            ) : (
              recent.map((n) => (
                <NotificationItem key={n._id} notification={n} onSelect={select} />
              ))
            )}
          </div>

          <Link
            to={`/${user.role}/notifications`}
            onClick={() => setIsOpen(false)}
            className="block border-t border-line px-4 py-3 text-center text-sm font-medium text-primary hover:bg-soft"
          >
            View all
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;