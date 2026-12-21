import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { useLeaves } from "../hooks/useLeaves";
import { useListQuery } from "../../shared/hooks/useListQuery";
import PageHeader from "../../shared/components/PageHeader";
import Table from "../../shared/components/Table";
import Button from "../../shared/components/Button";
import Pagination from "../../shared/components/Pagination";
import ErrorMessage from "../../shared/components/ErrorMessage";
import { formatDate, daysBetween } from "../../shared/utils/format";
import Badge from "../../shared/components/Badge";


const PAGE_SIZE = 10;

const LeaveInbox = ({ title, subtitle }) => {
  const {
    pendingLeaves,
    pendingPagination,
    pendingLoading,
    pendingError,
    decidingId,
    decideError,
    loadPendingLeaves,
    decide,
    resetDecideError,
  } = useLeaves();

  const { query, setPage } = useListQuery({}, pendingPagination);

  useEffect(() => {
    resetDecideError();
  }, [resetDecideError]);

  useEffect(() => {
    loadPendingLeaves({ ...query, limit: PAGE_SIZE });
  }, [loadPendingLeaves, query]);

  // clear the old message, then reload, so the click visibly does something
  const retry = () => {
    resetDecideError();
    loadPendingLeaves({ ...query, limit: PAGE_SIZE });
  };

  const columns = [
    {
      key: "requester",
      header: "Employee",
      render: (leave) => (
        <div>
          <p className="font-medium text-ink">{leave.requester?.name}</p>
          <p className="text-xs text-ink-muted">{leave.requester?.email}</p>
        </div>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      render: (leave) => (
        <span className="whitespace-nowrap">
          {formatDate(leave.fromDate)}
          {leave.toDate !== leave.fromDate && ` – ${formatDate(leave.toDate)}`}
        </span>
      ),
    },
    {
      key: "days",
      header: "Days",
      render: (leave) => daysBetween(leave.fromDate, leave.toDate),
    },
    {
      key: "balance",
      header: "Balance",
      render: (leave) => {
        if (!leave.balance) return "—";
        const { year, quota, remaining } = leave.balance;

        // days this request uses in the year it starts
        const yearEnd = `${year}-12-31`;
        const needed = daysBetween(leave.fromDate, leave.toDate < yearEnd ? leave.toDate : yearEnd);
        const over = needed > remaining;

        return (
          <div className="flex flex-col items-start gap-1">
            <span className={over ? "text-bad" : "text-ink"}>
              {remaining} of {quota} left ({year})
            </span>
            {over && <Badge tone="danger">Over quota</Badge>}
          </div>
        );
      },
    },
    { key: "reason", header: "Reason", className: "min-w-[180px]" },
    {
      key: "actions",
      header: "Decision",
      render: (leave) => {
        const busy = decidingId === leave._id;
        return (
          <div className="flex gap-2">
            <div className="w-28">
              <Button
                loading={busy}
                disabled={busy}
                onClick={() => decide(leave._id, "approved")}
                className="flex items-center justify-center gap-1.5 !py-2"
              >
                <Check size={15} aria-hidden="true" />
                Approve
              </Button>
            </div>
            <div className="w-28">
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => decide(leave._id, "rejected")}
                className="flex items-center justify-center gap-1.5 !py-2"
              >
                <X size={15} aria-hidden="true" />
                Reject
              </Button>
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} subtitle={subtitle} />

      {pendingError && <ErrorMessage message={pendingError} onRetry={retry} />}
      {decideError && <ErrorMessage message={decideError} onRetry={retry} />}

      <Table
        columns={columns}
        rows={pendingLeaves}
        loading={pendingLoading && pendingLeaves.length === 0}
        emptyMessage="You're all caught up. No requests are waiting."
      />

      <Pagination
        pagination={pendingPagination}
        onPageChange={setPage}
        loading={pendingLoading}
      />
    </div>
  );
};

export default LeaveInbox;