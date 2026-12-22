import { useEffect } from "react";
import { Bell } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import { useOpenNotification } from "../hooks/useOpenNotification";
import { useListQuery } from "../../shared/hooks/useListQuery";
import NotificationItem from "../components/NotificationItem";
import PageHeader from "../../shared/components/PageHeader";
import Card from "../../shared/components/Card";
import Select from "../../shared/components/Select";
import Button from "../../shared/components/Button";
import Pagination from "../../shared/components/Pagination";
import EmptyState from "../../shared/components/EmptyState";
import ErrorMessage from "../../shared/components/ErrorMessage";
import Skeleton from "../../shared/components/Skeleton";

const PAGE_SIZE = 10;

const NotificationsPage = () => {
  const { items, pagination, loading, error, unreadCount, loadNotifications, readAll } =
    useNotifications();
  const openNotification = useOpenNotification();
  const { query, setPage, setFilter } = useListQuery({ unread: "" }, pagination);

  useEffect(() => {
    loadNotifications({ ...query, limit: PAGE_SIZE });
  }, [loadNotifications, query]);

  const markAll = async () => {
    await readAll();
    loadNotifications({ ...query, limit: PAGE_SIZE }); // so the "unread only" view empties out
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
        action={
          <Button variant="ghost" onClick={markAll} disabled={unreadCount === 0}>
            Mark all as read
          </Button>
        }
      />

      <div className="sm:w-48">
        <Select
          aria-label="Filter notifications"
          value={query.unread}
          onChange={(e) => setFilter("unread", e.target.value)}
        >
          <option value="">All notifications</option>
          <option value="true">Unread only</option>
        </Select>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => loadNotifications({ ...query, limit: PAGE_SIZE })}
        />
      )}

      <Card padding={false}>
        {loading && items.length === 0 ? (
          <div className="flex flex-col gap-4 p-5">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-14 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={query.unread ? "No unread notifications" : "No notifications yet"}
            message="Updates about your leave, pay and team will appear here."
          />
        ) : (
          <div className="divide-y divide-line">
            {items.map((n) => (
              <NotificationItem key={n._id} notification={n} onSelect={openNotification} />
            ))}
          </div>
        )}
      </Card>

      <Pagination pagination={pagination} onPageChange={setPage} loading={loading} />
    </div>
  );
};

export default NotificationsPage;