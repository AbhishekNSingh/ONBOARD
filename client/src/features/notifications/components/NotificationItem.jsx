import {
  Bell,
  CalendarCheck,
  Gift,
  Inbox,
  Star,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { timeAgo } from "../../shared/utils/format";

const icons = {
  leave_requested: Inbox,
  leave_decided: CalendarCheck,
  payment: Wallet,
  bonus: Gift,
  advance: Wallet,
  rating: Star,
  team: Users,
  role: UserCog,
};

const NotificationItem = ({ notification, onSelect }) => {
  const Icon = icons[notification.type] ?? Bell;

  return (
    <button
      type="button"
      onClick={() => onSelect(notification)}
      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-soft focus-visible:bg-soft focus-visible:outline-none ${
        notification.read ? "" : "bg-soft/40"
      }`}
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-soft text-primary">
        <Icon size={16} aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-sm ${
            notification.read ? "text-ink" : "font-semibold text-ink"
          }`}
        >
          {notification.title}
        </span>
        <span className="mt-0.5 block break-words text-sm text-ink-muted">
          {notification.message}
        </span>
        <span className="mt-1 block text-xs text-ink-muted">
          {timeAgo(notification.createdAt)}
        </span>
      </span>

      {!notification.read && (
        <span
          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary"
          aria-label="Unread"
        />
      )}
    </button>
  );
};

export default NotificationItem;